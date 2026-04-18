import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/app/lib/db';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q');
  const tag = searchParams.get('tag');
  const eventId = searchParams.get('eventId');
  const db = await getDb();
  
  let sql = `
    SELECT p.*, e.name as eventName, e.date as eventDate, e.location as eventLocation
    FROM Photo p
    JOIN Event e ON p.eventId = e.id
  `;
  
  const params: any[] = [];
  const conditions: string[] = [];
  
  if (eventId) {
    conditions.push('p.eventId = ?');
    params.push(eventId);
  }
  
  if (tag) {
    sql += `
      JOIN PhotoTag pt ON p.id = pt.photoId
      JOIN Tag t ON pt.tagId = t.id
    `;
    conditions.push('t.name = ?');
    params.push(tag);
  }
  
  if (query) {
    conditions.push('(e.name LIKE ? OR EXISTS (SELECT 1 FROM PhotoTag pt JOIN Tag t ON pt.tagId = t.id WHERE pt.photoId = p.id AND t.name LIKE ?))');
    params.push(`%${query}%`, `%${query}%`);
  }
  
  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }
  
  sql += ' ORDER BY p.createdAt DESC';
  
  const photos = await db.all(sql, params);
  
  // 获取每张照片的标签
  for (const photo of photos) {
    const tags = await db.all(`
      SELECT t.* FROM Tag t
      JOIN PhotoTag pt ON t.id = pt.tagId
      WHERE pt.photoId = ?
    `, [photo.id]);
    photo.tags = tags;
  }
  
  return NextResponse.json(photos);
}