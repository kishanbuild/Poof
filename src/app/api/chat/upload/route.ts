import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';
import prisma from '@/lib/db/prisma';
const PERSIST = process.env.PERSIST_CHAT === 'true';

export const runtime = 'nodejs';

// POST multipart/form-data: roomCode, userId, userName, userAvatar?, file (single)
export async function POST(req: NextRequest){
  try {
    const formData = await req.formData();
    const roomCode = formData.get('roomCode')?.toString();
    const userId = formData.get('userId')?.toString();
    const userName = formData.get('userName')?.toString();
    const userAvatar = formData.get('userAvatar')?.toString();
    const file = formData.get('file') as File | null;
    if(!roomCode || !userId || !userName || !file){
      return NextResponse.json({ error: 'roomCode,userId,userName,file required' }, { status:400 });
    }
    // Ensure room
    let room: any = null;
    if(PERSIST){
      room = await prisma.room.findUnique({ where: { code: roomCode } });
      if(!room) room = await prisma.room.create({ data: { code: roomCode } });
    }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = new Uint8Array(arrayBuffer);
    const ext = path.extname(file.name) || '';
    const filename = crypto.randomUUID() + ext;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, filename), buffer);

  const attachment = { name: file.name, size: file.size, type: file.type, url: `/uploads/${filename}` };
  const inferredType = file.type.startsWith('image') ? 'image' : file.type.startsWith('video') ? 'video' : file.type.startsWith('audio') ? 'voice' : 'file';

    if(PERSIST && room){
      const message = await prisma.chatMessage.create({ data: {
        roomId: room.id,
        body: file.name,
        userId,
        userName,
        userAvatar: userAvatar || null,
        type: inferredType,
        attachments: [attachment]
      }});
      return NextResponse.json({ message, attachment });
    }
    return NextResponse.json({ attachment });
  } catch(e){
    console.error(e);
    return NextResponse.json({ error: 'upload failed' }, { status:500 });
  }
}
