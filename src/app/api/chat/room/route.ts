import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

const PERSIST = process.env.PERSIST_CHAT === 'true';

// GET /api/chat/room?roomCode=12345 - Get room info including vibe
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const roomCode = searchParams.get('roomCode');
    
    if (!roomCode) {
      return NextResponse.json({ error: 'roomCode required' }, { status: 400 });
    }

    if (!PERSIST) {
      return NextResponse.json({ 
        room: { 
          code: roomCode, 
          vibe: '💬', 
          createdAt: new Date().toISOString() 
        } 
      });
    }

    const room = await prisma.room.findUnique({ 
      where: { code: roomCode },
      select: { id: true, code: true, vibe: true, createdAt: true }
    });

    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    return NextResponse.json({ room });
  } catch (e: any) {
    console.error('[API] GET room error:', e);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

// POST /api/chat/room - Create or update room vibe
export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    const { roomCode, vibe } = data || {};
    
    if (!roomCode) {
      return NextResponse.json({ error: 'roomCode required' }, { status: 400 });
    }

    if (!PERSIST) {
      return NextResponse.json({ 
        room: { 
          code: roomCode, 
          vibe: vibe || '💬', 
          createdAt: new Date().toISOString() 
        } 
      });
    }

    const room = await prisma.room.upsert({
      where: { code: roomCode },
      create: { 
        code: roomCode, 
        vibe: vibe || '💬'
      },
      update: {
        // Only update vibe if room doesn't have one set (preserve existing room vibe)
        ...(vibe && { vibe })
      },
      select: { id: true, code: true, vibe: true, createdAt: true }
    });

    return NextResponse.json({ room });
  } catch (e: any) {
    console.error('[API] POST room error:', e);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
