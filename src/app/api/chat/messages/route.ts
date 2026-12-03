import { NextRequest, NextResponse } from "next/server";
import { sanitizeRoomCode } from "@/lib/security";

// GET /api/chat/messages?roomCode=12345&limit=50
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

    return NextResponse.json({
      roomCode,
      messages: [],
      nextCursor: null,
      ephemeral: true,
    });
  } catch (e) {
    console.error("[API] GET messages error:", e);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function POST() {
  return NextResponse.json(
    { error: "Chat messages are real-time ephemeral over WebSocket" },
    { status: 501 }
  );
}
