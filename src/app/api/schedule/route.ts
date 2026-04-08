import { NextResponse } from 'next/server';
import { getScheduleData } from '@/lib/excel';

export async function GET() {
  try {
    const data = getScheduleData();
    return NextResponse.json(data);
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Failed to load schedule data' }, { status: 500 });
  }
}
