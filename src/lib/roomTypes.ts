export type RoomMode = "create" | "join";
export type Vibe = "lime" | "pink" | "blue" | "orange";
export type MediaKind = "image" | "gif" | "video";

export interface SharedMedia {
  kind: MediaKind;
  url: string;
  name: string;
  mime?: string;
  data?: Blob;
  source: "upload" | "link";
}

export interface Reaction {
  label: "LOL" | "WOW" | "+1";
  memberIds: string[];
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  media?: SharedMedia;
  createdAt: number;
  reactions: Reaction[];
}

export interface Member {
  id: string;
  name: string;
  isHost?: boolean;
}

export type ConnectionKind = "local" | "p2p" | "connecting";

export interface RoomState {
  phase: "idle" | "connecting" | "active" | "closed" | "error";
  code: string;
  roomName: string;
  vibe: Vibe;
  isHost: boolean;
  clientId: string;
  connection: ConnectionKind;
  members: Member[];
  messages: ChatMessage[];
  typingNames: string[];
  error: string;
  notice: string;
  closeReason: string;
}

export type WirePayload =
  | { type: "probe"; name: string }
  | { type: "snapshot"; to?: string; code: string; roomName: string; vibe: Vibe; members: Member[]; messages: ChatMessage[] }
  | { type: "roster"; members: Member[] }
  | { type: "message"; message: ChatMessage }
  | { type: "typing"; name: string; active: boolean }
  | { type: "reaction"; messageId: string; label: Reaction["label"] }
  | { type: "reaction-update"; messageId: string; reactions: Reaction[] }
  | { type: "reject"; reason: string }
  | { type: "wipe"; name: string };

export type Envelope = WirePayload & { from?: string };

export const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function makeRoomCode() {
  const values = new Uint8Array(6);
  crypto.getRandomValues(values);
  return Array.from(values, (value) => CODE_ALPHABET[value % CODE_ALPHABET.length]).join("");
}

export function cleanRoomCode(value: string) {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
}

export function displayRoomCode(value: string) {
  const clean = cleanRoomCode(value);
  return clean.length > 3 ? `${clean.slice(0, 3)}-${clean.slice(3)}` : clean;
}

export function peerIdForRoom(code: string) {
  return `poof-room-v1-${cleanRoomCode(code).toLowerCase()}`;
}

export function cleanName(value: string) {
  return value.trim().replace(/\s+/g, " ").slice(0, 20);
}

export function cleanText(value: string) {
  return value.trim().slice(0, 1200);
}

export function createMessage(senderId: string, senderName: string, text: string, media?: SharedMedia): ChatMessage {
  return {
    id: crypto.randomUUID(),
    senderId,
    senderName,
    text: cleanText(text),
    media,
    createdAt: Date.now(),
    reactions: [],
  };
}
