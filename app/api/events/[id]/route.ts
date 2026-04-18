import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/app/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: eventId } = await params;
  const db = await getDb();
  const event = await db.get('SELECT * FROM Event WHERE id = ?', [eventId]);
  if (!event) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404 });
  }
  
  const photos = await db.all('SELECT * FROM Photo WHERE eventId = ? ORDER BY createdAt DESC', [eventId]);
  
  for (const photo of photos) {
    const tags = await db.all(`
      SELECT t.* FROM Tag t
      JOIN PhotoTag pt ON t.id = pt.tagId
      WHERE pt.photoId = ?
    `, [photo.id]);
    photo.tags = tags;
  }
  
  event.photos = photos;
  return NextResponse.json(event);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: eventId } = await params;
  const body = await request.json();
  const db = await getDb();
  const now = new Date().toISOString();
  
  await db.run(
    'UPDATE Event SET name = ?, date = ?, location = ?, description = ?, updatedAt = ? WHERE id = ?',
    [body.name, body.date, body.location, body.description || null, now, eventId]
  );
  
  const event = await db.get('SELECT * FROM Event WHERE id = ?', [eventId]);
  return NextResponse.json(event);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: eventId } = await params;
  const db = await getDb();
  await db.run('DELETE FROM Event WHERE id = ?', [eventId]);
  return NextResponse.json({ message: 'Event deleted successfully' });
}