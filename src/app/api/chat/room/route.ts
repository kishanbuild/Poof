import { NextRequest, NextResponse } from "next/server";
import { getRoomRecord, upsertRoomRecord } from "@/lib/room-store";
import { sanitizeRoomCode, sanitizeVibe } from "@/lib/security";

// GET /api/chat/room?roomCode=12345 - Get room info including vibe
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const roomCode = sanitizeRoomCode(searchParams.get("roomCode"));

    if (!roomCode) {
      return NextResponse.json(
        { error: "Valid alphanumeric roomCode (3-32 chars) required" },
        { status: 400 }
      );
    }

    const existing = getRoomRecord(roomCode);
    if (!existing) {
      return NextResponse.json({
        room: {
          code: roomCode,
          vibe: "💬",
          createdAt: new Date().toISOString(),
        },
        ephemeral: true,
      });
    }

    return NextResponse.json({
      room: {
        code: existing.code,
        vibe: existing.vibe,
        createdAt: existing.createdAt,
      },
      ephemeral: true,
    });
  } catch (e) {
    console.error("[API] GET room error:", e);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

// POST /api/chat/room - Create or update room vibe
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const roomCode = sanitizeRoomCode(body?.roomCode);
    if (!roomCode) {
      return NextResponse.json(
        { error: "Valid alphanumeric roomCode (3-32 chars) required" },
        { status: 400 }
      );
    }

    const vibe = sanitizeVibe(body?.vibe);
    const saved = upsertRoomRecord(roomCode, vibe);

    return NextResponse.json({
      room: {
        code: saved.code,
        vibe: saved.vibe,
        createdAt: saved.createdAt,
      },
      ephemeral: true,
    });
  } catch (e) {
    console.error("[API] POST room error:", e);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
