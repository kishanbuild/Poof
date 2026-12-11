<p align="center">
  <img src="public/logo.svg" alt="POOF! Logo" width="220" />
</p>

# POOF!

[![React](https://img.shields.io/badge/React-19.2-087ea4?style=for-the-badge&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-7.3-646cff?style=for-the-badge&logo=vite)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.1-06b6d4?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com)
[![PeerJS](https://img.shields.io/badge/PeerJS-WebRTC_1.5-7b4dff?style=for-the-badge)](https://peerjs.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge)](LICENSE)

**Private, temporary group chat rooms. Share messages, photos, memes, GIFs, and videos—then wipe everything when you leave.**

No accounts, no login walls, and no server-side message archive. Rooms run peer-to-peer between browsers using WebRTC (`PeerJS`) with an automatic `BroadcastChannel` fast-path for tabs in the same browser.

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

## Features

- **Zero Sign-Up:** Pick a display name (or join anonymously) and create or join a room with a 6-character code (`XXX-XXX`).
- **Ephemeral P2P Messaging:** Messages travel directly between connected browsers over WebRTC `DataConnection`s—never stored in a database.
- **Media Drops:** Share images (`JPG`, `PNG`, `WEBP`), animated `GIF`s, and short videos (`MP4`, `WEBM`) via local file upload (up to 2 MB) or direct `http(s)` URLs with preview before sending.
- **Live Room State:** Real-time member roster (capped at **8 members**), live typing indicators, and message reactions (`LOL`, `WOW`, `+1`).
- **One-Tap Wipe:** Leaving or triggering a wipe clears all in-memory messages, revokes uploaded `blob:` object URLs, and notifies all peers to close the room.
- **4 Room Vibes:** Customize room accent themes (`lime`, `pink`, `blue`, `orange`).

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | React `19.2.6`, TypeScript `5.9.3` |
| Build Tool | Vite `7.3.7` + `vite-plugin-singlefile` `2.3.0` |
| Styling | Tailwind CSS `4.1.17` (`@tailwindcss/vite`) |
| Typography | `Bricolage Grotesque` (display) & `Space Grotesk` (body), `DM Mono`, `Caveat` |
| Animations | Framer Motion `15.0.2` |
| P2P Transport | PeerJS `1.5.5` (WebRTC DataChannels) + `BroadcastChannel` API |
| Icons | Lucide React `1.90.0` |
| Utilities | `clsx`, `tailwind-merge` |

---

## Architecture & Technical Details

### 1. Room Code Generation
Room codes are generated client-side using `crypto.getRandomValues` from a 32-character unambiguous alphabet (`ABCDEFGHJKLMNPQRSTUVWXYZ23456789`, excluding `I`, `O`, `0`, `1`):
- 6 characters (formatted as `XXX-XXX` in the UI).
- Host registers a deterministic PeerJS ID derived from the room code (`peerIdForRoom(code)`).

### 2. Connection & Transport (`src/hooks/usePoofRoom.ts`)
- **Same-Browser Fast Path (`BroadcastChannel`):** When joining a room, the client first probes a local `BroadcastChannel` for an active host tab in the same browser. If found, messages and state sync locally without waiting for WebRTC signaling.
- **Cross-Device P2P (`PeerJS`):** If no local host responds, the guest connects to the host's PeerJS ID over WebRTC `DataConnection` in a host-relayed star topology.
- **Wire Protocol (`src/lib/roomTypes.ts`):** Typed `WirePayload` envelopes (`probe`, `snapshot`, `roster`, `message`, `typing`, `reaction`, `reaction-update`, `reject`, `wipe`).

### 3. Limits & Memory Management
- **Max Room Capacity:** `MAX_MEMBERS = 8`
- **In-Memory Message Buffer:** `MAX_MESSAGES = 120`
- **Media Uploads:** Binary `Blob` data is sent over the wire with `url` stripped (`toWireMessage`), recreated as local `blob:` URLs on recipients, and explicitly cleaned up via `URL.revokeObjectURL` (`revokeMessageMedia`) when the room wipes or unmounts.

### 4. Single-File Production Bundle
`vite.config.ts` includes `vite-plugin-singlefile`, allowing the production build (`npm run build`) to output a self-contained bundle in `dist/`.

### 5. Connection Flow

```mermaid
flowchart LR
  G[Guest Browser] -->|1. Probe| BC[BroadcastChannel]
  BC -->|Same-browser host found| L[Local Tab Sync]
  BC -->|No local host| P[PeerJS Signaling]
  P -->|WebRTC DataConnection| H[Host Browser Star Relay]
  H -->|Broadcast snapshot / messages / wipe| G
```

---

## Project Structure

```text
├── index.html                  # HTML entry point & Google Fonts
├── package.json                # Dependencies & scripts
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite + Tailwind v4 + SingleFile config
└── src/
    ├── App.tsx                 # Root app switching between landing & active room
    ├── main.tsx                # React 19 entry point
    ├── index.css               # Global styles, theme tokens & animations
    ├── data.ts                 # Landing page copy, features, use cases & FAQs
    ├── hooks/
    │   └── usePoofRoom.ts      # PeerJS + BroadcastChannel room state & lifecycle
    ├── lib/
    │   └── roomTypes.ts        # Room state, wire protocol & code utilities
    ├── utils/
    │   └── cn.ts               # clsx + tailwind-merge helper
    └── components/
        ├── Brand.tsx           # POOF! mark, logo & scribble SVG assets
        ├── SiteHeader.tsx      # Floating pill navigation bar
        ├── Hero.tsx            # Landing hero section
        ├── ChatMock.tsx        # Animated live chat preview widget
        ├── VanishScene.tsx     # Scroll-driven disappearing chat showcase
        ├── Sections.tsx        # Bento features, media tabs, privacy, steps & FAQ
        └── RoomExperience.tsx  # Room create/join launcher & live chat UI
```

---

## Getting Started

### Prerequisites
- **Node.js** 18+ and **npm**

### Installation & Development

```bash
# Install dependencies
npm install

# Start local dev server
npm run dev
```

### Production Build

```bash
# Build production bundle
npm run build

# Preview production build locally
npm run preview
```

---

## Privacy & Limitations

- **Signaling Metadata:** Public PeerJS signaling infrastructure sees connection metadata (room peer IDs/IP handshake) to establish WebRTC connections, not chat contents.
- **Direct Peer Visibility:** WebRTC peer-to-peer connections can expose network information (such as IP addresses) to other participants in the room. Only share room codes with people you trust.
- **Client-Side Copies:** Wiping a room clears POOF!'s live session state, but cannot prevent or undo screenshots, screen recordings, or manual downloads made by participants.

---

## Built By

**Built by Kishan Patel**

[![Follow on X](https://img.shields.io/badge/Follow_on_X-@kishanbuild-17131f?style=for-the-badge&logo=x)](https://x.com/kishanbuild)
[![GitHub](https://img.shields.io/badge/GitHub-kishanbuild-7b4dff?style=for-the-badge&logo=github)](https://github.com/kishanbuild/)

---

## License

MIT — see [LICENSE](./LICENSE) for details.
