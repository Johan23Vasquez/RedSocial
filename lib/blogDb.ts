import Database from "better-sqlite3";
import path from "path";

const DB_PATH = path.join(process.cwd(), "blog.db");
let db: Database.Database;

function getBlogDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.exec(`
      CREATE TABLE IF NOT EXISTS blog_entries (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        author     TEXT    NOT NULL,
        title      TEXT    NOT NULL,
        content    TEXT    NOT NULL,
        emoji      TEXT    NOT NULL DEFAULT '😄',
        image_url  TEXT,
        created_at TEXT    NOT NULL DEFAULT (datetime('now'))
      );
    `);
  }
  return db;
}

export default getBlogDb;