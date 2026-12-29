<p align="center">
  <img src="public/logo.svg" alt="POOF! Logo" width="220" />
</p>

# POOF!

[![React 19.2](https://img.shields.io/badge/React-19.2-087ea4?style=flat-square&logo=react)](https://react.dev)
[![TypeScript 5.9](https://img.shields.io/badge/TypeScript-5.9-3178c6?style=flat-square&logo=typescript)](https://www.typescriptlang.org)
[![Vite 7.3](https://img.shields.io/badge/Vite-7.3-646cff?style=flat-square&logo=vite)](https://vite.dev)
[![Tailwind CSS 4.1](https://img.shields.io/badge/Tailwind_CSS-4.1-06b6d4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)
[![PeerJS 1.5](https://img.shields.io/badge/PeerJS-WebRTC_1.5.5-7b4dff?style=flat-square)](https://peerjs.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=flat-square)](LICENSE)

**Private, disposable group chat rooms. Share text, photos, GIFs, and videos peer-to-peer — zero accounts, zero app backend, zero database.**

Rooms live strictly in active browser memory. Same-origin tabs discover each other via `BroadcastChannel` (750 ms probe); cross-device peers join a host-relayed **PeerJS WebRTC DataChannel** star topology.

[Live Demo](https://poof-chat.vercel.app/) · [Architecture](#architecture--wire-protocol) · [Security & Limitations](#security-privacy--engineering-limitations) · [Getting Started](#getting-started)

---

## Showcase

<p align="center">
  <img src="public/showcase.png" alt="POOF! Product Showcase — Hero, Features, Create/Join Room, and Live P2P Chat" width="100%" />
</p>

### Screenshots

| Landing Hero | Bento Features |
| :---: | :---: |
| <img src="public/hero.png" alt="POOF! Landing Hero with animated live chat preview" width="100%" /> | <img src="public/features.png" alt="POOF! Bento Features Grid" width="100%" /> |

| How It Works | Create / Join Room | Live P2P Chat Room |
| :---: | :---: | :---: |
| <img src="public/process.png" alt="POOF! 3-Step Flow" width="100%" /> | <img src="public/createjoinroom.png" alt="POOF! Create or Join Room Launcher" width="100%" /> | <img src="public/chatinterface.png" alt="POOF! Live Ephemeral P2P Chat Interface" width="100%" /> |

---

## Core Capabilities

- **Zero Sign-Up Room Codes**: 6-character `XXX-XXX` codes sampled with `crypto.getRandomValues` from an unambiguous 32-character alphabet (excludes `I`, `O`, `0`, `1`). Zero modulo bias (`256 % 32 === 0`), `32⁶ = 1,073,741,824` (30-bit) room space.
- **Hybrid Browser Sync**: Probes same-origin tabs via `BroadcastChannel` (`poof-live-${code}`) for `750 ms` before connecting cross-device over PeerJS WebRTC (`14 s` join timeout).
- **Ephemeral Media Drops**: Accepts any `image/*` or `video/*` upload up to **`2 MB`** (UI-enforced) or validated `http(s)` links with inline preview. Binary `Blob` payloads travel over the wire with sender-local `blob:` URLs stripped first.
- **Live Room State**: Roster capped at **`8` total members** (1 host + up to 7 guests), **`120`-message** rolling buffer, live typing indicators, and `LOL` / `WOW` / `+1` reactions.
- **Confirmed Wipe (`alertdialog`)**: Exiting or wiping broadcasts `{ type: "wipe" }`, flushes open connections, delays `peer.destroy()` by `1,500 ms` so the wipe packet clears, revokes all `blob:` object URLs, and wipes everyone's active copy.
- **4 Room Vibes**: `lime` (*Loud lime* `#dfff57`), `pink` (*Hot gossip* `#ff78b7`), `blue` (*Lowkey blue* `#82d9ff`), and `orange` (*Chaos orange* `#ff8a54`).

---

## Architecture & Wire Protocol

<p align="center">
  <img src="public/architecture.png" alt="POOF! Hybrid BroadcastChannel and PeerJS WebRTC Star-Relay Architecture" width="100%" />
</p>

```mermaid
flowchart LR
  subgraph Identity["01 · Identity & Local Tab"]
    CODE["crypto.getRandomValues\n32-char CODE_ALPHABET (0 bias)\npoof-room-v1-<lowercase>"]
    BC["BroadcastChannel\npoof-live-<UPPERCODE>\n750 ms probe"]
  end

  subgraph Signaling["02 · Third-Party WebRTC Infra (PeerJS 1.5.5 defaults)"]
    BROKER["Signaling Broker\n0.peerjs.com:443 (WSS)"]
    ICE["STUN: stun.l.google.com:19302\nTURN: {eu,us}-0.turn.peerjs.com:3478"]
  end

  subgraph Relay["03 · Host-Relayed Star Topology"]
    HOST["Host Tab (Single Room Authority)\nbroadcast() -> BC + PeerJS DataConnections\nMAX_MEMBERS = 8 (1 + 7 guests)"]
    GUEST["Guest Browser(s)\n14s join timeout · DTLS hop-by-hop"]
  end

  subgraph Mem["04 · Memory Hygiene & Bundle"]
    HYG["toWireMessage() strips blob:\nMAX_MESSAGES = 120\nrevokeMessageMedia() on evict/wipe/unmount"]
    DIST["vite-plugin-singlefile\n628 KB dist/index.html"]
  end

  CODE --> BC
  BC -->|"Same-origin host found"| HOST
  BC -->|"Timeout (750 ms)"| BROKER
  BROKER --> ICE --> HOST
  GUEST <-->|"9-event WirePayload (reliable: true)"| HOST
  HOST --> HYG
```

### All 9 `WirePayload` Events (`src/lib/roomTypes.ts`)

| Event `type` | Transport | Purpose |
| --- | --- | --- |
| `probe` | `BroadcastChannel` only | Discovers an existing host tab in the same browser origin |
| `snapshot` | Host → Joining Peer | Full room code, name, vibe, roster, and buffered messages (`<= 120`) |
| `roster` | Host → All | Updated member list after join/leave |
| `message` | Bidirectional via Host | Text (`<= 1200` chars) or media (`http(s)` URL or binary `Blob`) |
| `typing` | Bidirectional via Host | Active typing state per display name (`<= 20` chars) |
| `reaction` | Guest → Host | Toggle request (`"LOL" \| "WOW" \| "+1"`) for a `messageId` |
| `reaction-update` | Host → All | Authoritative reaction counts broadcast after toggle |
| `reject` | Host → Joining Peer | Refuses join when room exceeds `MAX_MEMBERS = 8` |
| `wipe` | Any → Host → All | Erases room messages/media and tears down transport |

### Memory & Lifecycle Hygiene (`src/hooks/usePoofRoom.ts`)
- **`toWireMessage()`** strips sender-local `blob:` URLs before serializing uploads over WebRTC/BC; recipients mint fresh object URLs locally from the received `Blob`.
- **`revokeMessageMedia()`** calls `URL.revokeObjectURL()` on 120-message eviction, snapshot replacement, wipe, host disconnect, error, cancel, and hook unmount.
- **Zero persistence**: No `localStorage`, `sessionStorage`, `indexedDB`, `document.cookie`, `fetch`, `innerHTML`, or `dangerouslySetInnerHTML` anywhere in `src/`.

### Single-File Portable Bundle
`vite.config.ts` bundles all JS/CSS via `vite-plugin-singlefile` `2.3.0` into a self-contained **`dist/index.html` (`628 KB`)**; static media from `public/` is copied alongside it.

---

## Tech Stack

| Layer | Exact Version |
| --- | --- |
| UI & Runtime | `react` `19.2.6`, `react-dom` `19.2.6`, `typescript` `5.9.3` |
| Build & Styling | `vite` `7.3.7`, `vite-plugin-singlefile` `2.3.0`, `tailwindcss` `4.1.17` |
| Motion & Icons | `framer-motion` `15.0.2`, `lucide-react` `1.90.0` |
| Transport | `peerjs` `1.5.5` (WebRTC DataChannels) + native `BroadcastChannel` |
| Utilities | `clsx` `2.1.1`, `tailwind-merge` `3.4.0` |
| Deployment | Vercel static Vite preset (`vercel.json`) |

---

## Project Structure

```text
├── index.html                  # HTML entry & Google Fonts
├── package.json                # Package scripts (dev / build / preview)
├── tsconfig.json               # TypeScript config (noUnusedLocals: true)
├── vite.config.ts              # Vite + Tailwind v4 + vite-plugin-singlefile
├── vercel.json                 # Static Vite deployment config
├── LICENSE                     # MIT license
├── public/                     # Logos, screenshots, showcase.png, architecture.png
└── src/
    ├── App.tsx                 # Root MotionConfig + landing/room switcher
    ├── main.tsx                # React 19 mount
    ├── index.css               # Tailwind v4 theme tokens & animations
    ├── data.ts                 # Landing copy, use cases & FAQs
    ├── hooks/
    │   └── usePoofRoom.ts      # Hybrid BroadcastChannel + PeerJS host-relay state machine
    ├── lib/
    │   └── roomTypes.ts        # 32-char CSPRNG room codes, peerIdForRoom, 9 WirePayload types
    ├── utils/
    │   └── cn.ts               # clsx + tailwind-merge
    └── components/
        ├── Brand.tsx, SiteHeader.tsx, Hero.tsx, ChatMock.tsx
        ├── VanishScene.tsx     # Scroll-driven vanishing message sequence (reduced-motion safe)
        ├── Sections.tsx        # Bento features, media tabs, privacy, steps & FAQ
        └── RoomExperience.tsx  # Launcher, 4 vibes, media modal, confirm-wipe alertdialog
```

---

## Getting Started

### Prerequisites
- **Node.js** `^20.19.0 || >=22.12.0` (required by Vite `7.3.7`) and `npm`

```bash
npm install
npm run dev      # Local dev server
npm run build    # Produces self-contained dist/index.html (628 KB) + public assets
npm run preview  # Serve dist/ locally
```

*(Note: `package.json` currently defines `dev`, `build`, and `preview` only — no automated test runner, linter, or `tsc --noEmit` step in `build`.)*

---

## Security, Privacy & Engineering Limitations

Documented honestly so reviewers know the exact trust model:

1. **DTLS hop-by-hop (not app-layer E2EE)**: DataChannels are encrypted between each guest and the host via WebRTC DTLS, **but the host tab relays and sees plaintext messages and media**. There is no room-wide key agreement beyond DTLS.
2. **Zero *app* servers, not zero network infra**: POOF! operates no database or custom API server, **but** cross-device WebRTC relies on PeerJS `1.5.5` defaults: signaling broker `0.peerjs.com:443`, STUN `stun.l.google.com:19302`, and TURN `turn:{eu,us}-0.turn.peerjs.com:3478` (seeing peer IDs/IPs/handshake metadata, not chat contents).
3. **Peer IP exposure & external media**: WebRTC ICE exposes participant IP addresses to room peers; external `http(s)` media renders without `referrerPolicy="no-referrer"`.
4. **Host single point of failure**: If the host tab sleeps, disconnects, or crashes, the room terminates immediately and guests wipe their local state (no host migration or `peer.reconnect()`).
5. **Relayed payload trust gaps (`hostReceive`)**: URL `http(s)` validation and the `2 MB` upload limit are enforced in the sender UI only — `hostReceive()` trusts incoming `message` objects without re-validating `media.url`, `media.data` size, `message.id` collisions, or `BroadcastChannel` sender membership. Any guest can also trigger `wipe`.
6. **Transport & UI edge cases**: `BroadcastChannel` `reject` during the 750 ms probe falls back to PeerJS instead of failing fast; crashed same-browser tabs linger in the roster; binary deserialization checks `instanceof Blob` only (not `ArrayBuffer`/`Uint8Array`); late-join snapshots re-send all up to 120 messages including binary Blobs synchronously; `<aside>` roster is hidden on `<1024px`.
7. **Repo hygiene**: No automated tests/CI, duplicate Google Font loading (`index.html` + `src/index.css`), minor unused code (`MaskedLine`, `accentMap`, `Zap`), missing CSP headers in `vercel.json`, and placeholder `[2024] [POOF!]` in `LICENSE`.

---

## Built By

**Kishan Patel** · [GitHub (@kishanbuild)](https://github.com/kishanbuild/) · [X (@kishanbuild)](https://x.com/kishanbuild) · [MIT License](LICENSE)
