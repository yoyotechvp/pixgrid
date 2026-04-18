import { NextRequest, NextResponse } from 'next/server';
import { getDb, generateId } from '@/app/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: photoId } = await params;
  const db = await getDb();
  const photo = await db.get('SELECT * FROM Photo WHERE id = ?', [photoId]);
  if (!photo) {
    return NextResponse.json({ error: 'Photo not found' }, { status: 404 });
  }
  
  const tags = await db.all(`
    SELECT t.* FROM Tag t
    JOIN PhotoTag pt ON t.id = pt.tagId
    WHERE pt.photoId = ?
  `, [photoId]);
  photo.tags = tags;
  
  return NextResponse.json(photo);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: photoId } = await params;
  const body = await request.json();
  const { tags } = body;
  
  if (tags && Array.isArray(tags)) {
    const db = await getDb();
    
    // 先清除现有的标签关联
    await db.run('DELETE FROM PhotoTag WHERE photoId = ?', [photoId]);
    
    // 创建或获取标签，并关联到照片
    const tagPromises = tags.map(async (tagName: string) => {
      let tag = await db.get('SELECT * FROM Tag WHERE name = ?', [tagName]);
      if (!tag) {
        const tagId = generateId();
        const now = new Date().toISOString();
        await db.run(
          'INSERT INTO Tag (id, name, createdAt) VALUES (?, ?, ?)',
          [tagId, tagName, now]
        );
        tag = { id: tagId, name: tagName, createdAt: now };
      }
      return tag;
    });
    
    const tagInstances = await Promise.all(tagPromises);
    
    // 关联标签到照片
    for (const tag of tagInstances) {
      await db.run(
        'INSERT INTO PhotoTag (photoId, tagId) VALUES (?, ?)',
        [photoId, tag.id]
      );
    }
    
    // 获取更新后的照片
    const photo = await db.get('SELECT * FROM Photo WHERE id = ?', [photoId]);
    const updatedTags = await db.all(`
      SELECT t.* FROM Tag t
      JOIN PhotoTag pt ON t.id = pt.tagId
      WHERE pt.photoId = ?
    `, [photoId]);
    photo.tags = updatedTags;
    
    return NextResponse.json(photo);
  }
  
  return NextResponse.json({ error: 'Tags must be an array' }, { status: 400 });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: photoId } = await params;
  const db = await getDb();
  await db.run('DELETE FROM Photo WHERE id = ?', [photoId]);
  return NextResponse.json({ message: 'Photo deleted successfully' });
}