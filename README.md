<div align="center">

<img src="public/Hero.png" alt="VibeRoom — Anonymous Real-Time Chat Rooms" width="100%" />

# VibeRoom

**Anonymous, ephemeral real-time chat rooms with 13 custom vibe themes, live typing & voice indicators, safe media sharing, and automatic room purge.**

[![Live App](https://img.shields.io/badge/Live-viberoom--ai.vercel.app-7c3aed?style=for-the-badge)](https://viberoom-ai.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-15.5-000000?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-18.3-087ea4?style=for-the-badge&logo=react)](https://react.dev)
[![WebSockets](https://img.shields.io/badge/WebSockets-ws_8.18-06b6d4?style=for-the-badge)](https://github.com/websockets/ws)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge)](LICENSE)

</div>

---

## Live Walkthrough

<p align="center">
  <img src="public/viberoom-demo.gif" alt="VibeRoom interactive walkthrough across hero, features, room studio, and WebSocket chat" width="100%" />
</p>

> Prefer higher-resolution playback? View or download [public/viberoom-demo.webm](public/viberoom-demo.webm).

<p align="center">
  <img src="public/Showcase.png" alt="VibeRoom showcase — Landing Hero, Feature Cards, Room Studio, and Live WebSocket Chat Room" width="100%" />
</p>

---

## Architecture Overview

VibeRoom separates the **Next.js 15 App Router** frontend + REST endpoints from a standalone **ws WebSocket broker** (`server.ws.ts`), holding active room state in memory with automatic cleanup — zero permanent message database required.

<p align="center">
  <img src="public/architecture.png" alt="VibeRoom System Architecture" width="100%" />
</p>

### Key Technical Features

- **13 Custom Vibe Themes ([theme.ts](src/lib/chat/theme.ts))**: `💬` General Chat, `🌌` Night Chill, `🎮` Neon Cyber, `🐣` Meme Room, `🧋` Cozy Aesthetic, `🎧` Lo-Fi Beats, `📘` Focus Study, `🎨` Creative Studio, `🌿` Nature Calm, `🏖️` Beach Sunset, `✨` Minimal, `❤️` Warm Lounge, and `🔥` Hot Topics — complete with adaptive light/dark gradients and custom SVG wallpapers.
- **Standalone WebSocket Broker ([server.ws.ts](server.ws.ts))**:
  - Origin-checked WebSocket upgrades (`verifyClient` via `CORS_ORIGINS`), `64 KB` max frame payload, `2,000`-character message cap, and a `200`-message per-room ring buffer (`MAX_ROOM_MESSAGES`).
  - Live `typing` and `recording` presence events (`userTyping`, `userRecording`), message replies (`replyTo`), reaction toggling with empty-key pruning, and automatic `10-minute` idle cleanup when all peers leave.
  - Built-in `/health` HTTP telemetry endpoint reporting active `clients`, `rooms`, and `uptime`.
- **Hardened File Upload & Link Validation ([security.ts](src/lib/security.ts), [upload/route.ts](src/app/api/chat/upload/route.ts), [MessageBubble.tsx](src/components/chat/MessageBubble.tsx))**:
  - Per-IP sliding-window upload rate limit (`20` uploads per `60s`, HTTP `429`), strict `10 MB` cap (`MAX_UPLOAD_BYTES`, HTTP `413`), UUID filenames, and `SAFE_UPLOAD_MIME_TO_EXT` allowlisting (supports images, WebM/MP3/WAV/OGG/M4A voice & audio, MP4/WebM video, PDF, plain text; blocks `.html`, `.svg`, and `.js` XSS payloads with `415`).
  - `getSafeUrl()` filters rendered links and media attachments against `javascript:`/`data:` schemes and loopback/private SSRF targets.
- **In-Memory Room Registry ([room-store.ts](src/lib/room-store.ts), [room/route.ts](src/app/api/chat/room/route.ts))**:
  - Validates `roomCode` (`3–32` `[a-zA-Z0-9_-]`) via `sanitizeRoomCode()` and persists each room's vibe across `?join=` invite flows (`5,000` rooms max, `24h` TTL).
- **PWA Ready & Theme Aware ([next.config.js](next.config.js))**: Installable PWA (`next-pwa`) with strict security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) and WebAudio join/leave notification chimes.

---

## Project Structure

```text
VibeRoom-main/
├── server.ws.ts                    # Standalone WebSocket broker (:5051) + /health endpoint
├── server.dev.ts                   # Cross-platform concurrent dev launcher (Next + WS)
├── src/
│   ├── app/
│   │   ├── page.tsx                # Landing page, hero banner & feature cards
│   │   ├── about/page.tsx          # Privacy & stack overview
│   │   ├── chat/
│   │   │   ├── create/page.tsx     # Room Studio: display name, avatar, vibe picker & room join
│   │   │   └── room/[roomId]/page.tsx # Real-time chat workspace, roster, uploads & voice notes
│   │   └── api/
│   │       ├── health/route.ts     # Next.js runtime health endpoint
│   │       └── chat/
│   │           ├── room/route.ts   # Validated GET/POST room vibe registry
│   │           ├── messages/route.ts # Ephemeral message route validator
│   │           └── upload/route.ts # Rate-limited 10 MB MIME-allowlisted upload handler
│   ├── components/
│   │   ├── HeroSection.tsx         # Vibrant hero section with confetti CTA & PWA install button
│   │   ├── chat/MessageBubble.tsx  # Safe linkified messages, media viewer, replies & reactions
│   │   └── chat/RoomJoinPrompt.tsx # Invite join modal syncing room vibe & avatar
│   └── lib/
│       ├── security.ts             # Room/display sanitizers, MIME allowlist, SSRF & IP rate limiter
│       ├── room-store.ts           # Bounded TTL in-memory room registry
│       ├── session.ts              # Tab-scoped sessionStorage + user preference helpers
│       └── chat/theme.ts           # 13 VibeTheme definitions & SVG wallpaper generators
└── next.config.js & vercel.json    # PWA configuration & security headers
```

---

## Local Setup

### Prerequisites

- Node.js `>= 20` and npm `>= 10`

### Installation & Development

```bash
git clone https://github.com/thekishandev/VibeRoom.git
cd VibeRoom
npm install
cp .env.example .env.local
npm run dev:all
```

This runs both services together:
- **Next.js App**: `http://localhost:3000`
- **WebSocket Broker**: `ws://localhost:5051` (health endpoint at `http://localhost:5051/health`)

### Environment Variables (`.env.example`)

| Variable | Default | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_WS_URL` | `ws://localhost:5051` | Public WebSocket endpoint (`wss://...` in production; localhost routes to `:5051` automatically) |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | Canonical frontend URL used for shareable room invite links |
| `PORT` | `5051` | Listening port for `server.ws.ts` (`WS_PORT` fallback supported) |
| `CORS_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | Comma-separated origin allowlist checked during WebSocket handshakes |

### Scripts

| Command | Action |
| :--- | :--- |
| `npm run dev:all` | Run Next.js dev server + `server.ws.ts` concurrently |
| `npm run ws` | Start standalone WebSocket broker (`npx tsx server.ws.ts`) |
| `npm run test` | Run Vitest unit & security specs (`vitest run`) |
| `npm run typecheck` | Strict TypeScript verification (`tsc --noEmit`) |
| `npm run lint` | Next.js ESLint check |
| `npm run build` | Production Next.js build |
| `npm run start:all` | Run production Next.js server + WebSocket broker |
| `npm run health:check` | Query `http://localhost:5051/health` JSON telemetry |

---

## Docker & Deployment

Run the Next.js frontend and standalone WebSocket server independently ([DEPLOYMENT.md](DEPLOYMENT.md)):

```bash
# 1. Standalone WebSocket Broker
docker build -f Dockerfile.websocket -t viberoom-ws .
docker run -d -p 5051:5051 -e PORT=5051 -e CORS_ORIGINS=https://viberoom-ai.vercel.app viberoom-ws

# 2. Next.js Web Frontend
docker build -t viberoom-web .
docker run -d -p 3000:3000 -e NEXT_PUBLIC_WS_URL=wss://your-ws-host viberoom-web
```

---

## Verification

- `npm test`: `2` test files (`5` tests in `src/lib/security.test.ts` and `src/lib/chat/types.test.ts`) passing
- `npm run typecheck` & `tsc --noEmit server.ws.ts`: `0` TypeScript errors
- `npm run lint`: `0` ESLint warnings or errors
- `npm run build`: `11/11` routes compiled cleanly under Next.js `15.5.29`

---

## Author

Built by **Kishan Patel** ([@thekishandev](https://github.com/thekishandev)) · MIT License
