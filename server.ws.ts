import { WebSocketServer, WebSocket } from 'ws';
import { randomUUID } from 'crypto';
// Lazy-load Prisma to avoid requiring it before env is ready
// Optional persistence via Prisma; disabled when PERSIST_CHAT!=='true'
const PERSIST = process.env.PERSIST_CHAT === 'true';
let prisma: any = null;
async function getPrisma(){
  if(!PERSIST) return null;
  if(prisma) return prisma;
  const mod = await import('./src/lib/db/prisma');
  prisma = (mod as any).default;
  return prisma;
}

interface Client { socket: WebSocket; room: string; id: string; name: string; avatar?: string }
interface FileAttachment { id?: string; name: string; size: number; type: string; url: string; thumbnail?: string }
interface ChatMessage { id: string; room: string; userId: string; name: string; message: string; timestamp: Date; reactions: Record<string,string[]>; userAvatar?: string; type?: 'text'|'image'|'video'|'file'|'voice'; attachments?: FileAttachment[]; replyTo?: { messageId: string; message: string; name: string } }
interface RoomState { messages: ChatMessage[]; users: Set<string>; vibe?: string }

const PORT = parseInt(process.env.PORT || process.env.WS_PORT || '5051',10);
const wss = new WebSocketServer({ port: PORT });
const clients: Client[] = [];
const rooms: Map<string, RoomState> = new Map();

function broadcast(room: string, data: any, exclude?: string){
  const payload = JSON.stringify(data);
  clients.forEach(c=> { if(c.room===room && c.id!==exclude) { try{ c.socket.send(payload); }catch{} } });
}

wss.on('connection', (socket: WebSocket) => {
  let self: Client | null = null;
  socket.on('message', (raw: import('ws').RawData) => {
    let msg: any; try { msg = JSON.parse(raw.toString()); } catch { return; }
    
    if (msg.type === 'join') {
      const { roomId, name, avatar, roomVibe } = msg.payload;
      self = { socket, room: roomId, id: randomUUID(), name: name || 'Anonymous', avatar };
      clients.push(self);
      
      if (!rooms.has(roomId)) {
        rooms.set(roomId, { messages: [], users: new Set(), vibe: roomVibe });
      }
      
      const state = rooms.get(roomId)!; 
      state.users.add(self.id);
      
      // Only update room vibe if it's not already set (first user sets the vibe)
      if (!state.vibe && roomVibe) {
        state.vibe = roomVibe;
      }
      
      (async () => {
        try {
          const p = await getPrisma();
          if(p){
            // Check if room exists and get its current vibe
            const existingRoom = await p.room.findUnique({
              where: { code: roomId }
            });
            
            if (existingRoom) {
              // Room exists, use its vibe (don't override with new user's vibe)
              state.vibe = existingRoom.vibe || state.vibe;
            } else {
              // New room, create with the vibe from the first user
              await p.room.create({
                data: { 
                  code: roomId, 
                  vibe: roomVibe || '💬' // default vibe if none provided
                }
              });
              state.vibe = roomVibe || '💬';
            }
            
            const persisted = await p.chatMessage.findMany({ 
              where: { room: { code: roomId } }, 
              orderBy: { createdAt: 'desc' }, 
              take: 100 
            });
            
            const mapped: ChatMessage[] = persisted.reverse().map((msg: any) => ({ 
              id: msg.id, 
              room: roomId, 
              userId: msg.userId, 
              name: msg.userName, 
              message: msg.body, 
              timestamp: msg.createdAt, 
              reactions: (msg.reactions as Record<string, string[]>) || {}, 
              userAvatar: msg.userAvatar || undefined, 
              type: (msg.type as any) || 'text', 
              attachments: (msg.attachments as any) || [],
              replyTo: (msg.replyTo as any) || undefined
            }));
            
            const existing = new Set(state.messages.map(m => m.id));
            state.messages = [...mapped.filter(m => !existing.has(m.id)), ...state.messages];
          }
        } catch (err) {
          console.error('[WS] join error', err);
        } finally {
          // Send room data to the joining user with the room's persistent vibe
          socket.send(JSON.stringify({ 
            type: 'roomData', 
            payload: { 
              messages: state.messages, 
              users: Array.from(state.users).map(id => ({ 
                id, 
                name: clients.find(c => c.id === id)?.name || 'User', 
                isTyping: false, 
                avatar: clients.find(c => c.id === id)?.avatar 
              })), 
              yourUserId: self!.id, 
              roomVibe: state.vibe // This is the persistent room vibe
            } 
          }));
          
          broadcast(roomId, { 
            type: 'userJoined', 
            payload: { 
              user: { id: self!.id, name: self!.name, avatar: self!.avatar }, 
              users: Array.from(state.users).map(id => ({ 
                id, 
                name: clients.find(c => c.id === id)?.name || 'User', 
                isTyping: false, 
                avatar: clients.find(c => c.id === id)?.avatar 
              })),
              roomVibe: state.vibe // Broadcast the room vibe to all users
            } 
          }, self!.id);
        }
      })();
      return;
    }
    if (!self) return;
    if (msg.type === 'chat') {
      const state = rooms.get(self.room); 
      if (!state) return;
      
      (async () => {
        try {
          const p = await getPrisma();
          if(p){
            const dbRoom = await p.room.findUnique({ where: { code: self!.room } });
            if (!dbRoom) return;
            
            const created = await p.chatMessage.create({ 
              data: { 
                roomId: dbRoom.id, 
                body: msg.payload.message, 
                userId: self!.id, 
                userName: self!.name, 
                userAvatar: self!.avatar || null, 
                reactions: {}, 
                type: 'text', 
                attachments: [],
                replyTo: msg.payload.replyTo || null
              } 
            });
            
            const newMsg: ChatMessage = { 
              id: created.id, 
              room: self!.room, 
              userId: self!.id, 
              name: self!.name, 
              message: msg.payload.message, 
              timestamp: created.createdAt, 
              reactions: {}, 
              userAvatar: self!.avatar, 
              type: 'text', 
              attachments: [],
              replyTo: msg.payload.replyTo || undefined
            };
            
            state.messages.push(newMsg);
            // Broadcast to all users in the room (including sender for confirmation)
            const payload = JSON.stringify({ type: 'chat', payload: newMsg });
            clients.forEach(c => {
              if (c.room === self!.room) {
                try { c.socket.send(payload); } catch {}
              }
            });
            return;
          }
        } catch (err) { 
          console.error('[WS] chat error', err); 
        }
        
        // No persistence fallback
        const newMsg: ChatMessage = { 
          id: randomUUID(), 
          room: self!.room, 
          userId: self!.id, 
          name: self!.name, 
          message: msg.payload.message, 
          timestamp: new Date(), 
          reactions: {}, 
          userAvatar: self!.avatar, 
          type: 'text', 
          attachments: [],
          replyTo: msg.payload.replyTo || undefined
        };
        
        state.messages.push(newMsg);
        // Broadcast to all users in the room (including sender for confirmation)
        const fallbackPayload = JSON.stringify({ type: 'chat', payload: newMsg });
        clients.forEach(c => {
          if (c.room === self!.room) {
            try { c.socket.send(fallbackPayload); } catch {}
          }
        });
      })();
      return;
    }
    if (msg.type === 'file') {
      const state = rooms.get(self.room); if (!state) return;
  const att = msg.payload.attachment as FileAttachment | undefined;
      if (!att) return;
  const inferredType: 'image'|'video'|'file'|'voice' = att.type?.startsWith('image') ? 'image' : att.type?.startsWith('video') ? 'video' : att.type?.startsWith('audio') ? 'voice' : 'file';
      (async () => {
        try {
          const p = await getPrisma();
          if(p){
            const dbRoom = await p.room.findUnique({ where: { code: self!.room } });
            if (!dbRoom) return;
            const created = await p.chatMessage.create({ data: { roomId: dbRoom.id, body: att.name, userId: self!.id, userName: self!.name, userAvatar: self!.avatar || null, reactions: {}, type: inferredType, attachments: [att] } });
            const newMsg: ChatMessage = { id: created.id, room: self!.room, userId: self!.id, name: self!.name, message: att.name, timestamp: created.createdAt, reactions: {}, userAvatar: self!.avatar, type: inferredType, attachments: [att] };
            state.messages.push(newMsg);
            broadcast(self!.room, { type: 'chat', payload: newMsg });
            return;
          }
        } catch (err) { console.error('[WS] file error', err); }
        const newMsg: ChatMessage = { id: randomUUID(), room: self!.room, userId: self!.id, name: self!.name, message: att.name, timestamp: new Date(), reactions: {}, userAvatar: self!.avatar, type: inferredType, attachments: [att] };
        state.messages.push(newMsg);
        broadcast(self!.room, { type: 'chat', payload: newMsg });
      })();
      return;
    }
    if (msg.type === 'reaction') {
      const state = rooms.get(self.room); if (!state) return; const { messageId, emoji } = msg.payload;
      const target = state.messages.find(m => m.id === messageId); if (!target || !self) return;
      target.reactions[emoji] = target.reactions[emoji] || [];
  if (!self) return;
  const selfId = self.id;
  if (!target.reactions[emoji].includes(selfId)) target.reactions[emoji].push(selfId); else target.reactions[emoji] = target.reactions[emoji].filter(x => x !== selfId);
      broadcast(self.room, { type: 'reactionUpdate', payload: { messageId, reactions: target.reactions } });
  (async () => { const p = await getPrisma(); if(p){ try { await p.chatMessage.update({ where: { id: messageId }, data: { reactions: target.reactions } }); } catch { /* ignore */ } } })();
      return;
    }
  });
  socket.on('close', ()=> {
    if(self){
      const room = rooms.get(self.room); if(room){ room.users.delete(self.id); }
      broadcast(self.room, { type:'userLeft', payload:{ user:{ id:self.id, name:self.name }, users: room ? Array.from(room.users).map(id=>({ id, name: clients.find(c=>c.id===id)?.name||'User', isTyping:false, avatar: clients.find(c=>c.id===id)?.avatar })) : [] } }, self.id);
      const idx = clients.findIndex(c=>c===self); if(idx>-1) clients.splice(idx,1);
    }
  });
});

console.log(`[WS] Server running on port ${PORT}`);

// Health check endpoint for Render/production monitoring
import { createServer } from 'http';
const healthServer = createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      status: 'healthy', 
      clients: clients.length, 
      rooms: rooms.size,
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    }));
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }
});

// Health server on different port for HTTP health checks
const HEALTH_PORT = parseInt(process.env.PORT || process.env.HEALTH_PORT || String(PORT + 1), 10);
healthServer.listen(HEALTH_PORT, () => {
  console.log(`[HEALTH] Health check server running on port ${HEALTH_PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('[WS] Graceful shutdown initiated');
  wss.close(() => {
    healthServer.close(() => {
      console.log('[WS] Server closed');
      process.exit(0);
    });
  });
});
