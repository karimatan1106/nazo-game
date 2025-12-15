const express = require('express');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// データベース初期化
const db = new Database(path.join(__dirname, 'game.db'));
db.exec(`
  CREATE TABLE IF NOT EXISTS scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    score INTEGER NOT NULL,
    submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// ミドルウェア
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 得点計算関数
function calculateScore(key) {
  const upperKey = key.toUpperCase();
  if (upperKey === 'AI') {
    return 99;
  } else if (upperKey === 'HUMAN') {
    return 100;
  }
  return 0;
}

// 回答送信API
app.post('/api/submit', (req, res) => {
  const { name, key } = req.body;

  if (!name || !key) {
    return res.status(400).json({ error: '名前とキーワードを入力してください' });
  }

  const score = calculateScore(key);

  // データベースに保存
  const stmt = db.prepare('INSERT INTO scores (name, score) VALUES (?, ?)');
  const result = stmt.run(name, score);

  res.json({
    success: true,
    score: score,
    id: result.lastInsertRowid
  });
});

// ランキング取得API
app.get('/api/ranking', (req, res) => {
  const stmt = db.prepare(`
    SELECT name, score, submitted_at
    FROM scores
    ORDER BY score DESC, submitted_at ASC
    LIMIT 100
  `);
  const rankings = stmt.all();
  res.json(rankings);
});

// サーバー起動
app.listen(PORT, () => {
  console.log(`謎解きゲームサーバーが起動しました: http://localhost:${PORT}`);
});
