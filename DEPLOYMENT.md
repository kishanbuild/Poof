# Deployment Guide: VibeRoom

VibeRoom deploys cleanly as two lightweight services with no external database required:

1. **Web Frontend & API (`Next.js 15`)** — Deploy on Vercel or via `Dockerfile`.
2. **Standalone WebSocket Broker (`server.ws.ts`)** — Deploy on Render, Railway, Fly.io, or via `Dockerfile.websocket`.

---

## 1. WebSocket Broker (`server.ws.ts`)

- **Build Command**: `npm ci` (or `npm install`)
- **Start Command**: `npm run ws:prod` (`NODE_ENV=production npx tsx server.ws.ts`)
- **Health Check Path**: `/health`

### Required Environment Variables

```env
PORT=5051
NODE_ENV=production
CORS_ORIGINS=https://viberoom-ai.vercel.app
```

---

## 2. Next.js Frontend (Vercel)

1. Import the GitHub repository into Vercel (Framework Preset: **Next.js**).
2. Configure environment variables in Vercel Project Settings:

```env
NEXT_PUBLIC_WS_URL=wss://your-ws-service.onrender.com
NEXT_PUBLIC_APP_URL=https://viberoom-ai.vercel.app
```

> **Note on Ephemeral File Uploads**: Local writes under `public/uploads/` work out of the box in single-container Node deployments. On stateless serverless platforms (such as Vercel), attach external object storage if you require persistent file URLs across cold starts.
