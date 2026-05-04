import Database from "better-sqlite3";
import path from "path";

const DB_PATH = path.join(process.cwd(), "social.db");
let db: Database.Database;

function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    initSchema(db);
  }
  return db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS posts (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      author     TEXT    NOT NULL DEFAULT 'Anónimo',
      content    TEXT    NOT NULL,
      image_url  TEXT,
      likes      INTEGER NOT NULL DEFAULT 0,
      created_at TEXT    NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS liked_posts (
      post_id  INTEGER NOT NULL,
      session  TEXT    NOT NULL,
      PRIMARY KEY (post_id, session),
      FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
    );
  `);
}

export default getDb;