import { NextRequest, NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import { join } from 'path';
import { mkdirSync } from 'fs';
import { getDb, generateId } from '@/app/lib/db';

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const eventId = formData.get('eventId') as string;
  const files = formData.getAll('files') as File[];
  
  if (!eventId || files.length === 0) {
    return NextResponse.json(
      { error: 'eventId and files are required' },
      { status: 400 }
    );
  }
  
  const uploadDir = join(process.cwd(), 'public', 'uploads', eventId);
  mkdirSync(uploadDir, { recursive: true });
  
  const db = await getDb();
  const photos = [];
  
  for (const file of files) {
    const buffer = Buffer.from(await file.arrayBuffer());
    const fileName = `${Date.now()}_${file.name}`;
    const filePath = join(uploadDir, fileName);
    await writeFile(filePath, buffer);
    
    const now = new Date().toISOString();
    const photo = {
      id: generateId(),
      eventId,
      path: `/uploads/${eventId}/${fileName}`,
      createdAt: now,
    };
    
    await db.run(
      'INSERT INTO Photo (id, eventId, path, createdAt) VALUES (?, ?, ?, ?)',
      [photo.id, photo.eventId, photo.path, photo.createdAt]
    );
    
    photo.tags = [];
    photos.push(photo);
  }
  
  return NextResponse.json(photos);
}