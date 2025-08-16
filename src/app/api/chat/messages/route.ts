import { NextRequest, NextResponse } from 'next/server';
// import prisma from '@/lib/db/prisma';  // Removed for frontend-only deployment
const PERSIST = process.env.PERSIST_CHAT === 'true';

// GET /api/chat/messages?roomCode=12345&limit=50&cursor=<id>
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const roomCode = searchParams.get('roomCode');
    if (!roomCode) return NextResponse.json({ error: 'roomCode required' }, { status: 400 });
    const limit = Math.min(parseInt(searchParams.get('limit') || '50', 10), 100);
    const cursor = searchParams.get('cursor');

    if(!PERSIST){
      return NextResponse.json({ messages: [], nextCursor: null });
    }
    
    // Database operations not available in frontend-only deployment
    return NextResponse.json({ messages: [], nextCursor: null, info: 'Database not available in frontend deployment' });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

// POST /api/chat/messages
// { roomCode, body, userId, userName, userAvatar, type? }
export async function POST(req: NextRequest) {
  try {
    if(!PERSIST){
      return NextResponse.json({ error: 'Persistence disabled' }, { status: 501 });
    }
    
    // Database operations not available in frontend-only deployment
    return NextResponse.json({ error: 'Database not available in frontend deployment' }, { status: 501 });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
