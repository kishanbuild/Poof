import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import {
  createRateLimiter,
  generateSafeUploadName,
  getClientIp,
  MAX_UPLOAD_BYTES,
  resolveSafeUploadExtension,
  sanitizeDisplayName,
  sanitizeFileDisplayName,
  sanitizeRoomCode,
} from "@/lib/security";

export const runtime = "nodejs";

const checkUploadLimit = createRateLimiter(20, 60_000);

// POST multipart/form-data: roomCode, userId, userName, file (single)
export async function POST(req: NextRequest) {
  try {
    const clientIp = getClientIp(req.headers);
    if (!checkUploadLimit(clientIp)) {
      return NextResponse.json(
        { error: "Upload rate limit exceeded. Please wait a minute." },
        { status: 429 }
      );
    }

    const formData = await req.formData();
    const roomCode = sanitizeRoomCode(formData.get("roomCode")?.toString());
    const userId = formData.get("userId")?.toString().trim();
    const userName = sanitizeDisplayName(formData.get("userName")?.toString());
    const file = formData.get("file") as File | null;

    if (!roomCode || !userId || !file) {
      return NextResponse.json(
        { error: "Valid roomCode, userId, and file are required" },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "File exceeds maximum allowed size of 10 MB" },
        { status: 413 }
      );
    }

    const safeExt = resolveSafeUploadExtension(file.type);
    if (!safeExt) {
      return NextResponse.json(
        { error: `Unsupported or restricted file type: ${file.type || "unknown"}` },
        { status: 415 }
      );
    }

    const buffer = new Uint8Array(await file.arrayBuffer());
    const filename = generateSafeUploadName(safeExt);
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, filename), buffer);

    const safeName = sanitizeFileDisplayName(file.name);
    const attachment = {
      name: safeName,
      size: file.size,
      type: file.type,
      url: `/uploads/${filename}`,
      uploadedBy: userName,
    };

    return NextResponse.json({ attachment });
  } catch (e) {
    console.error("[API] upload error:", e);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
