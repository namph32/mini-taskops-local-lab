import express from "express";
import cors from "cors";
import multer from "multer";
import fs from "fs";
import pkg from "pg";
const { Pool } = pkg;

const PORT = Number(process.env.PORT || 4100);
const HOST = process.env.HOST || "0.0.0.0";
const DATABASE_URL = process.env.DATABASE_URL;
const UPLOAD_DIR = process.env.UPLOAD_DIR || "/app/uploads";
const MAX_FILE_SIZE_MB = Number(process.env.MAX_FILE_SIZE_MB || 5);
const CORS_ORIGIN = (process.env.CORS_ORIGIN || "").split(",").map(x => x.trim()).filter(Boolean);

if (!DATABASE_URL) {
  console.error("DATABASE_URL is required");
  process.exit(1);
}

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const app = express();
app.use(express.json());
app.use(cors({
  origin(origin, callback) {
    if (!origin || CORS_ORIGIN.length === 0 || CORS_ORIGIN.includes(origin)) return callback(null, true);
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  }
}));
app.use("/uploads", express.static(UPLOAD_DIR));

const pool = new Pool({ connectionString: DATABASE_URL });
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`)
});
const upload = multer({ storage, limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024 } });

async function ensureSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tasks (
      id UUID PRIMARY KEY,
      title VARCHAR(200) NOT NULL,
      description TEXT,
      status VARCHAR(20) NOT NULL DEFAULT 'open',
      attachment_url TEXT,
      attachment_name VARCHAR(255),
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);
}
function newId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
app.get('/health', async (_req, res) => {
  const result = { app: 'up', db: 'down', storage: 'up' };
  try { await pool.query('SELECT 1'); result.db = 'up'; } catch {}
  try { fs.accessSync(UPLOAD_DIR, fs.constants.W_OK); result.storage = 'up'; } catch { result.storage = 'down'; }
  const ok = result.app === 'up' && result.db === 'up' && result.storage === 'up';
  res.status(ok ? 200 : 503).json(result);
});
app.get('/api/tasks', async (_req, res) => {
  const { rows } = await pool.query('SELECT * FROM tasks ORDER BY created_at DESC');
  res.json(rows);
});
app.post('/api/tasks', async (req, res) => {
  const { title, description } = req.body || {};
  if (!title || !String(title).trim()) return res.status(400).json({ message: 'title is required' });
  const id = newId();
  const { rows } = await pool.query(
    `INSERT INTO tasks (id, title, description, status) VALUES ($1, $2, $3, 'open') RETURNING *`,
    [id, String(title).trim(), description || null]
  );
  res.status(201).json(rows[0]);
});
app.patch('/api/tasks/:id/status', async (req, res) => {
  const { status } = req.body || {};
  if (!['open', 'done'].includes(status)) return res.status(400).json({ message: 'status must be open or done' });
  const { rows } = await pool.query(`UPDATE tasks SET status=$2, updated_at=NOW() WHERE id=$1 RETURNING *`, [req.params.id, status]);
  if (!rows[0]) return res.status(404).json({ message: 'task not found' });
  res.json(rows[0]);
});
app.post('/api/tasks/:id/attachment', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'file is required' });
  const attachmentUrl = `/uploads/${req.file.filename}`;
  const { rows } = await pool.query(
    `UPDATE tasks SET attachment_url=$2, attachment_name=$3, updated_at=NOW() WHERE id=$1 RETURNING *`,
    [req.params.id, attachmentUrl, req.file.originalname]
  );
  if (!rows[0]) return res.status(404).json({ message: 'task not found' });
  res.json(rows[0]);
});

(async () => {
  try {
    await ensureSchema();
    app.listen(PORT, HOST, () => console.log(`Backend listening on ${HOST}:${PORT}`));
  } catch (err) {
    console.error('Bootstrap failed:', err.message);
    process.exit(1);
  }
})();
