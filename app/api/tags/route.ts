import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/app/lib/db';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q');
  const db = await getDb();
  
  if (query) {
    const tags = await db.all('SELECT * FROM Tag WHERE name LIKE ? ORDER BY name ASC', [`%${query}%`]);
    return NextResponse.json(tags);
  }
  
  const tags = await db.all('SELECT * FROM Tag ORDER BY name ASC');
  return NextResponse.json(tags);
}