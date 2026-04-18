import { NextRequest, NextResponse } from 'next/server';
import { getDb, generateId } from '@/app/lib/db';

export async function GET() {
  const db = await getDb();
  const events = await db.all('SELECT * FROM Event ORDER BY createdAt DESC');
  return NextResponse.json(events);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const db = await getDb();
  const now = new Date().toISOString();
  const event = {
    id: generateId(),
    ...body,
    createdAt: now,
    updatedAt: now,
  };
  await db.run(
    'INSERT INTO Event (id, name, date, location, description, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [event.id, event.name, event.date, event.location, event.description || null, event.createdAt, event.updatedAt]
  );
  return NextResponse.json(event);
}