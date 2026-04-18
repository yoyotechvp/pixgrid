import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

let db: any = null;

export async function getDb() {
  if (!db) {
    db = await open({
      filename: 'prisma/dev.db',
      driver: sqlite3.Database,
    });
    
    // 创建表结构
    await db.exec(`
      CREATE TABLE IF NOT EXISTS Event (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        date TEXT NOT NULL,
        location TEXT NOT NULL,
        description TEXT,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      );
      
      CREATE TABLE IF NOT EXISTS Photo (
        id TEXT PRIMARY KEY,
        eventId TEXT NOT NULL,
        path TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        FOREIGN KEY (eventId) REFERENCES Event(id) ON DELETE CASCADE
      );
      
      CREATE TABLE IF NOT EXISTS Tag (
        id TEXT PRIMARY KEY,
        name TEXT UNIQUE NOT NULL,
        createdAt TEXT NOT NULL
      );
      
      CREATE TABLE IF NOT EXISTS PhotoTag (
        photoId TEXT NOT NULL,
        tagId TEXT NOT NULL,
        PRIMARY KEY (photoId, tagId),
        FOREIGN KEY (photoId) REFERENCES Photo(id) ON DELETE CASCADE,
        FOREIGN KEY (tagId) REFERENCES Tag(id) ON DELETE CASCADE
      );
    `);
  }
  return db;
}

export function generateId() {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}