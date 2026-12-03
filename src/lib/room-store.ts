export interface RoomRecord {
  code: string;
  vibe: string;
  createdAt: string;
  updatedAt: number;
}

const MAX_ROOMS = 5000;
const ROOM_TTL_MS = 24 * 60 * 60 * 1000;

declare global {
  // eslint-disable-next-line no-var
  var __viberoomRegistry: Map<string, RoomRecord> | undefined;
}

function getRegistry(): Map<string, RoomRecord> {
  if (!globalThis.__viberoomRegistry) {
    globalThis.__viberoomRegistry = new Map<string, RoomRecord>();
  }
  return globalThis.__viberoomRegistry;
}

function pruneExpired(registry: Map<string, RoomRecord>) {
  const now = Date.now();
  for (const [code, room] of Array.from(registry.entries())) {
    if (now - room.updatedAt > ROOM_TTL_MS) {
      registry.delete(code);
    }
  }
  if (registry.size > MAX_ROOMS) {
    const overflow = registry.size - MAX_ROOMS;
    let removed = 0;
    for (const key of Array.from(registry.keys())) {
      registry.delete(key);
      removed += 1;
      if (removed >= overflow) break;
    }
  }
}

export function getRoomRecord(code: string): RoomRecord | null {
  const registry = getRegistry();
  pruneExpired(registry);
  return registry.get(code) || null;
}

export function upsertRoomRecord(code: string, vibe: string): RoomRecord {
  const registry = getRegistry();
  pruneExpired(registry);
  const existing = registry.get(code);
  const record: RoomRecord = {
    code,
    vibe,
    createdAt: existing?.createdAt || new Date().toISOString(),
    updatedAt: Date.now(),
  };
  registry.set(code, record);
  return record;
}
