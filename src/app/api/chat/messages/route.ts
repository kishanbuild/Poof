import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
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
    // find room by code
    const room = await prisma.room.findUnique({ where: { code: roomCode } });
    if (!room) return NextResponse.json({ messages: [], nextCursor: null });

    const query: any = {
      where: { roomId: room.id },
      orderBy: { createdAt: 'desc' },
      take: limit + 1,
    };
    if (cursor) query.cursor = { id: cursor }, query.skip = 1;

    const rows = await prisma.chatMessage.findMany(query);
    const hasMore = rows.length > limit;
    const sliced = hasMore ? rows.slice(0, limit) : rows;
    return NextResponse.json({
      messages: sliced.reverse(),
      nextCursor: hasMore ? sliced[sliced.length - 1].id : null,
    });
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
    const data = await req.json();
    const { roomCode, body, userId, userName, userAvatar, type } = data || {};
    if (!roomCode || !body || !userId || !userName) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    let room = await prisma.room.findUnique({ where: { code: roomCode } });
    if (!room) {
      room = await prisma.room.create({ data: { code: roomCode, vibe: data.vibe || null } });
    }

    const message = await prisma.chatMessage.create({
      data: {
        roomId: room.id,
        body,
        userId,
        userName,
        userAvatar: userAvatar || null,
        type: type || 'text',
        reactions: {},
      },
    });
    return NextResponse.json({ message });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
