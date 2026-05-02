/**
 * Hexo Studio - A cross-platform desktop application for managing Hexo blogs.
 * Inspired by and derived from Qexo (https://github.com/Qexo/Qexo).
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

import Database from 'better-sqlite3'
import path from 'path'
import { app } from 'electron'
import { v4 as uuidv4 } from 'uuid'

let db: Database.Database

export function getDb(): Database.Database {
  return db
}

export async function initDatabase(): Promise<void> {
  const dbPath = path.join(app.getPath('userData'), 'qexo.db')
  db = new Database(dbPath)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')

  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      content TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS images (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      url TEXT NOT NULL,
      size TEXT NOT NULL DEFAULT '0',
      date TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT '',
      deleteConfig TEXT NOT NULL DEFAULT '{}'
    );

    CREATE TABLE IF NOT EXISTS friends (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      url TEXT NOT NULL,
      imageUrl TEXT NOT NULL DEFAULT '',
      time TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      time TEXT NOT NULL,
      label TEXT NOT NULL,
      content TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS custom_fields (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      content TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS statistic_uv (
      id TEXT PRIMARY KEY,
      ip TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS statistic_pv (
      id TEXT PRIMARY KEY,
      url TEXT NOT NULL,
      number INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS talks (
      id TEXT PRIMARY KEY,
      content TEXT NOT NULL,
      tags TEXT NOT NULL DEFAULT '[]',
      time TEXT NOT NULL,
      like_data TEXT NOT NULL DEFAULT '[]',
      custom_values TEXT NOT NULL DEFAULT '{}'
    );

    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      filename TEXT NOT NULL DEFAULT '',
      path TEXT NOT NULL,
      date REAL NOT NULL,
      front_matter TEXT NOT NULL DEFAULT '{}',
      status INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS caches (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      content TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      is_staff INTEGER NOT NULL DEFAULT 1,
      api_key_hash TEXT DEFAULT ''
    );

    CREATE INDEX IF NOT EXISTS idx_settings_name ON settings(name);
    CREATE INDEX IF NOT EXISTS idx_caches_name ON caches(name);
    CREATE INDEX IF NOT EXISTS idx_images_date ON images(date);
    CREATE INDEX IF NOT EXISTS idx_posts_path ON posts(path);
    CREATE INDEX IF NOT EXISTS idx_posts_date ON posts(date);
    CREATE INDEX IF NOT EXISTS idx_talks_time ON talks(time);
  `)

  migrateTalksTable()
  seedDefaults()
}

function migrateTalksTable() {
  try {
    const cols = db.prepare("PRAGMA table_info(talks)").all() as { name: string }[]
    const hasValuesCol = cols.some(c => c.name === 'values')
    if (hasValuesCol) {
      db.exec(`
        CREATE TABLE talks_new (
          id TEXT PRIMARY KEY,
          content TEXT NOT NULL,
          tags TEXT NOT NULL DEFAULT '[]',
          time TEXT NOT NULL,
          like_data TEXT NOT NULL DEFAULT '[]',
          custom_values TEXT NOT NULL DEFAULT '{}'
        );
        INSERT INTO talks_new (id, content, tags, time, like_data, custom_values)
          SELECT id, content, tags, time, like_data, values FROM talks;
        DROP TABLE talks;
        ALTER TABLE talks_new RENAME TO talks;
      `)
    }
  } catch {}
}

function seedDefaults() {
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as any
  if (userCount.count === 0) {
    const crypto = require('crypto')
    const hash = crypto.createHash('sha256').update('admin').digest('hex')
    db.prepare('INSERT INTO users (id, username, password_hash, is_staff) VALUES (?, ?, ?, ?)').run(
      uuidv4(), 'admin', hash, 1
    )
  }
  const initStep = db.prepare("SELECT content FROM settings WHERE name = 'INIT'").get() as any
  if (!initStep) {
    db.prepare("INSERT INTO settings (id, name, content) VALUES (?, 'INIT', '6')").run(uuidv4())
  }
}

export function closeDatabase(): void {
  if (db) {
    db.close()
  }
}
