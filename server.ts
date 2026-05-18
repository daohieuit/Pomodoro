import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize SQLite
  const db = new Database("timer.db");
  db.pragma("journal_mode = DELETE"); // Use standard robust rollback journal to avoid messy shm/wal files on disk

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task TEXT,
      duration INTEGER,
      mode TEXT,
      completed_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  app.use(express.json());

  // API Routes
  app.get("/api/sessions", (req, res) => {
    try {
      const sessions = db.prepare("SELECT * FROM sessions ORDER BY completed_at DESC LIMIT 50").all();
      res.json(sessions);
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch sessions" });
    }
  });

  app.post("/api/sessions", (req, res) => {
    const { task, duration, mode } = req.body;
    const completed_at = new Date().toISOString();
    try {
      const info = db.prepare("INSERT INTO sessions (task, duration, mode, completed_at) VALUES (?, ?, ?, ?)").run(task || "Focus Session", duration, mode, completed_at);
      res.json({ id: info.lastInsertRowid });
    } catch (err) {
      res.status(500).json({ error: "Failed to save session" });
    }
  });

  app.delete("/api/sessions", (req, res) => {
    try {
      db.prepare("DELETE FROM sessions").run();
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: "Failed to clear sessions" });
    }
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
