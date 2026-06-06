const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

// ===== 初始化数据文件 =====
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, '[]', 'utf-8');
}

function readNotes() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  } catch {
    return [];
  }
}

function writeNotes(notes) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(notes, null, 2), 'utf-8');
}

// ===== 中间件 =====
app.use(express.json());

// ===== 静态文件服务 =====
app.use(express.static(__dirname, {
  index: 'index.html',
  extensions: ['html']
}));

// ===== API 路由 =====

// 获取所有笔记
app.get('/api/notes', (req, res) => {
  res.json(readNotes());
});

// 新建笔记
app.post('/api/notes', (req, res) => {
  const notes = readNotes();
  const note = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    title: req.body.title || '',
    content: req.body.content || '',
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  notes.unshift(note);
  writeNotes(notes);
  res.json(note);
});

// 更新笔记
app.put('/api/notes/:id', (req, res) => {
  const notes = readNotes();
  const idx = notes.findIndex(n => n.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: '笔记不存在' });
  }
  notes[idx] = {
    ...notes[idx],
    title: req.body.title !== undefined ? req.body.title : notes[idx].title,
    content: req.body.content !== undefined ? req.body.content : notes[idx].content,
    updatedAt: Date.now()
  };
  writeNotes(notes);
  res.json(notes[idx]);
});

// 删除笔记
app.delete('/api/notes/:id', (req, res) => {
  let notes = readNotes();
  const before = notes.length;
  notes = notes.filter(n => n.id !== req.params.id);
  if (notes.length === before) {
    return res.status(404).json({ error: '笔记不存在' });
  }
  writeNotes(notes);
  res.json({ ok: true });
});

// ===== 启动 =====
app.listen(PORT, '0.0.0.0', () => {
  console.log('================================');
  console.log('  随记 · 在线记事本');
  console.log(`  地址: http://localhost:${PORT}`);
  console.log('================================');
});
