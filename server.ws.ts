import { createServer } from "http";
import { randomUUID } from "crypto";
import { WebSocketServer, WebSocket, type RawData } from "ws";
import {
  getSafeUrl,
  isOriginAllowed,
  sanitizeDisplayName,
  sanitizeFileDisplayName,
  sanitizeRoomCode,
  sanitizeVibe,
} from "./src/lib/security";

interface Client {
  socket: WebSocket;
  room: string;
  id: string;
  name: string;
  avatar?: string;
  isTyping: boolean;
  isRecording: boolean;
}

interface FileAttachment {
  id?: string;
  name: string;
  size: number;
  type: string;
  url: string;
  thumbnail?: string;
}

interface ChatMessage {
  id: string;
  room: string;
  userId: string;
  name: string;
  message: string;
  timestamp: Date;
  reactions: Record<string, string[]>;
  userAvatar?: string;
  type?: "text" | "image" | "video" | "file" | "voice";
  attachments?: FileAttachment[];
  replyTo?: { messageId: string; message: string; name: string };
}

interface RoomState {
  messages: ChatMessage[];
  users: Set<string>;
  vibe?: string;
  cleanupTimer?: NodeJS.Timeout;
}

const PORT = parseInt(process.env.PORT || process.env.WS_PORT || "5051", 10);
const MAX_ROOM_MESSAGES = 200;
const MAX_MESSAGE_LENGTH = 2000;
const CLEANUP_DELAY_MS = 10 * 60 * 1000;

const clients: Client[] = [];
const rooms: Map<string, RoomState> = new Map();

const server = createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        status: "healthy",
        clients: clients.length,
        rooms: rooms.size,
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
      })
    );
  } else {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not Found");
  }
});

const wss = new WebSocketServer({
  server,
  maxPayload: 64 * 1024,
  verifyClient: ({ origin }, done) => {
    if (!isOriginAllowed(origin, process.env.CORS_ORIGINS)) {
      done(false, 403, "Forbidden origin");
      return;
    }
    done(true);
  },
});

function serializeRoomUsers(roomState: RoomState) {
  return Array.from(roomState.users).map((id) => {
    const client = clients.find((c) => c.id === id);
    return {
      id,
      name: client?.name || "User",
      isTyping: client?.isTyping || false,
      isRecording: client?.isRecording || false,
      avatar: client?.avatar,
    };
  });
}

function broadcast(room: string, data: unknown, exclude?: string) {
  const payload = JSON.stringify(data);
  clients.forEach((c) => {
    if (c.room === room && c.id !== exclude && c.socket.readyState === WebSocket.OPEN) {
      try {
        c.socket.send(payload);
      } catch {
        // Ignore stale socket errors
      }
    }
  });
}

function pushRoomMessage(state: RoomState, msg: ChatMessage) {
  state.messages.push(msg);
  if (state.messages.length > MAX_ROOM_MESSAGES) {
    state.messages.splice(0, state.messages.length - MAX_ROOM_MESSAGES);
  }
}

wss.on("connection", (socket: WebSocket) => {
  let self: Client | null = null;

  socket.on("message", (raw: RawData) => {
    let msg: { type?: unknown; payload?: Record<string, unknown> };
    try {
      msg = JSON.parse(raw.toString()) as {
        type?: unknown;
        payload?: Record<string, unknown>;
      };
    } catch {
      return;
    }

    const payload = msg?.payload || {};

    if (msg.type === "join") {
      const roomId = sanitizeRoomCode(payload.roomId);
      if (!roomId) {
        socket.send(
          JSON.stringify({
            type: "error",
            payload: { message: "Invalid room code." },
          })
        );
        return;
      }

      const requestedVibe = sanitizeVibe(payload.roomVibe);
      self = {
        socket,
        room: roomId,
        id: randomUUID(),
        name: sanitizeDisplayName(payload.name),
        avatar:
          typeof payload.avatar === "string" ? payload.avatar.slice(0, 8) : "😊",
        isTyping: false,
        isRecording: false,
      };
      clients.push(self);

      if (!rooms.has(roomId)) {
        rooms.set(roomId, {
          messages: [],
          users: new Set(),
          vibe: requestedVibe,
        });
      }

      const state = rooms.get(roomId)!;
      if (state.cleanupTimer) {
        clearTimeout(state.cleanupTimer);
        state.cleanupTimer = undefined;
      }

      state.users.add(self.id);
      if (!state.vibe && payload.roomVibe) {
        state.vibe = requestedVibe;
      }

      socket.send(
        JSON.stringify({
          type: "roomData",
          payload: {
            messages: state.messages,
            users: serializeRoomUsers(state),
            yourUserId: self.id,
            roomVibe: state.vibe || "💬",
          },
        })
      );

      broadcast(
        roomId,
        {
          type: "userJoined",
          payload: {
            user: { id: self.id, name: self.name, avatar: self.avatar },
            users: serializeRoomUsers(state),
            roomVibe: state.vibe || "💬",
          },
        },
        self.id
      );
      return;
    }

    if (!self) return;
    const state = rooms.get(self.room);
    if (!state) return;

    if (msg.type === "chat") {
      const text =
        typeof payload.message === "string" ? payload.message.trim() : "";
      if (!text || text.length > MAX_MESSAGE_LENGTH) return;

      const rawReply = payload.replyTo as
        | { messageId?: unknown; message?: unknown; name?: unknown }
        | undefined;
      const replyTo =
        rawReply &&
        typeof rawReply.messageId === "string" &&
        typeof rawReply.message === "string"
          ? {
              messageId: rawReply.messageId.slice(0, 64),
              message: rawReply.message.slice(0, 240),
              name: sanitizeDisplayName(rawReply.name),
            }
          : undefined;

      const newMsg: ChatMessage = {
        id: randomUUID(),
        room: self.room,
        userId: self.id,
        name: self.name,
        message: text,
        timestamp: new Date(),
        reactions: {},
        userAvatar: self.avatar,
        type: "text",
        attachments: [],
        replyTo,
      };

      pushRoomMessage(state, newMsg);
      broadcast(self.room, { type: "chat", payload: newMsg });
      return;
    }

    if (msg.type === "file") {
      const att = payload.attachment as
        | {
            id?: unknown;
            name?: unknown;
            size?: unknown;
            type?: unknown;
            url?: unknown;
          }
        | undefined;
      if (!att) return;

      const safeUrl = getSafeUrl(att.url);
      if (!safeUrl) return;

      const mime = typeof att.type === "string" ? att.type.toLowerCase() : "";
      const inferredType: ChatMessage["type"] = mime.startsWith("image")
        ? "image"
        : mime.startsWith("video")
        ? "video"
        : mime.startsWith("audio")
        ? "voice"
        : "file";

      const safeAtt: FileAttachment = {
        id: typeof att.id === "string" ? att.id.slice(0, 64) : randomUUID(),
        name: sanitizeFileDisplayName(att.name),
        size: typeof att.size === "number" && att.size >= 0 ? att.size : 0,
        type: mime,
        url: safeUrl,
      };

      const newMsg: ChatMessage = {
        id: randomUUID(),
        room: self.room,
        userId: self.id,
        name: self.name,
        message: safeAtt.name,
        timestamp: new Date(),
        reactions: {},
        userAvatar: self.avatar,
        type: inferredType,
        attachments: [safeAtt],
      };

      pushRoomMessage(state, newMsg);
      broadcast(self.room, { type: "chat", payload: newMsg });
      return;
    }

    if (msg.type === "reaction") {
      const messageId =
        typeof payload.messageId === "string" ? payload.messageId : "";
      const emoji =
        typeof payload.emoji === "string" ? payload.emoji.slice(0, 8) : "";
      if (!messageId || !emoji) return;

      const target = state.messages.find((m) => m.id === messageId);
      if (!target) return;

      const existing = target.reactions[emoji] || [];
      if (existing.includes(self.id)) {
        const next = existing.filter((x) => x !== self!.id);
        if (next.length === 0) {
          delete target.reactions[emoji];
        } else {
          target.reactions[emoji] = next;
        }
      } else {
        target.reactions[emoji] = [...existing, self.id];
      }

      broadcast(self.room, {
        type: "reactionUpdate",
        payload: { messageId, reactions: target.reactions },
      });
      return;
    }

    if (msg.type === "typing") {
      const isTyping = Boolean(payload.isTyping);
      self.isTyping = isTyping;
      broadcast(
        self.room,
        {
          type: "userTyping",
          payload: { userId: self.id, name: self.name, isTyping },
        },
        self.id
      );
      return;
    }

    if (msg.type === "recording") {
      const isRecording = Boolean(payload.isRecording);
      self.isRecording = isRecording;
      broadcast(
        self.room,
        {
          type: "userRecording",
          payload: { userId: self.id, name: self.name, isRecording },
        },
        self.id
      );
    }
  });

  socket.on("close", () => {
    if (!self) return;
    const closedClient = self;
    const room = rooms.get(closedClient.room);
    const idx = clients.findIndex((c) => c === closedClient);
    if (idx > -1) clients.splice(idx, 1);

    if (room) {
      room.users.delete(closedClient.id);
      broadcast(
        closedClient.room,
        {
          type: "userLeft",
          payload: {
            user: { id: closedClient.id, name: closedClient.name },
            users: serializeRoomUsers(room),
          },
        },
        closedClient.id
      );

      if (room.users.size === 0) {
        room.cleanupTimer = setTimeout(() => {
          const current = rooms.get(closedClient.room);
          if (current && current.users.size === 0) {
            rooms.delete(closedClient.room);
          }
        }, CLEANUP_DELAY_MS);
      }
    }
  });
});

console.log(`[WS] Server running on port ${PORT}`);

server.listen(PORT, () => {
  console.log(`[HTTP+WS] Server listening on port ${PORT}`);
  console.log(`[HEALTH] Health check available at http://localhost:${PORT}/health`);
});

process.on("SIGTERM", () => {
  console.log("[WS] Graceful shutdown initiated");
  wss.close(() => {
    server.close(() => {
      console.log("[WS] Server closed");
      process.exit(0);
    });
  });
});
