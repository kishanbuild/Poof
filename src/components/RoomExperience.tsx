import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  Check,
  Copy,
  FileImage,
  Film,
  Image as ImageIcon,
  Link2,
  LoaderCircle,
  LockKeyhole,
  Paperclip,
  Plus,
  Radio,
  Share2,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  X,
  Zap,
} from "lucide-react";
import type { usePoofRoom } from "../hooks/usePoofRoom";
import {
  cleanRoomCode,
  displayRoomCode,
  type ChatMessage,
  type MediaKind,
  type RoomMode,
  type SharedMedia,
  type Vibe,
} from "../lib/roomTypes";
import { Logo, PoofMark } from "./Brand";
import { cn } from "../utils/cn";

const vibes: { id: Vibe; label: string; color: string }[] = [
  { id: "lime", label: "Loud lime", color: "#dfff57" },
  { id: "pink", label: "Hot gossip", color: "#ff78b7" },
  { id: "blue", label: "Lowkey blue", color: "#82d9ff" },
  { id: "orange", label: "Chaos orange", color: "#ff8a54" },
];

const vibeColors: Record<Vibe, string> = {
  lime: "#dfff57",
  pink: "#ff78b7",
  blue: "#82d9ff",
  orange: "#ff8a54",
};

async function copyText(value: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}

function MediaView({ media }: { media: SharedMedia }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className="flex min-h-28 items-center gap-3 rounded-xl bg-black/10 p-4 text-sm">
        <Link2 className="h-5 w-5 shrink-0" />
        <span>This media link is unavailable or blocked by its host.</span>
      </div>
    );
  }
  if (media.kind === "video") {
    return (
      <video
        src={media.url}
        controls
        playsInline
        preload="metadata"
        className="max-h-[26rem] w-full rounded-xl bg-black object-contain"
        onError={() => setFailed(true)}
        aria-label={media.name}
      />
    );
  }
  return (
    <img
      src={media.url}
      alt={media.name || (media.kind === "gif" ? "Shared GIF" : "Shared image")}
      loading="lazy"
      className="max-h-[26rem] w-full rounded-xl bg-black/5 object-contain"
      onError={() => setFailed(true)}
    />
  );
}

function MessageBubble({ message, own, onReact }: { message: ChatMessage; own: boolean; onReact: (label: "LOL" | "WOW" | "+1") => void }) {
  const time = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(message.createdAt);
  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className={cn("group flex max-w-[88%] flex-col sm:max-w-[76%]", own ? "ml-auto items-end" : "items-start")}
    >
      <div className={cn("mb-1.5 flex items-center gap-2 px-1 text-[11px] font-bold uppercase tracking-[0.12em]", own ? "flex-row-reverse" : "")}>
        <span>{own ? "You" : message.senderName}</span>
        <span className="font-medium normal-case tracking-normal text-[#746e7c]">{time}</span>
      </div>
      <div
        className={cn(
          "min-w-24 overflow-hidden rounded-[1.3rem] border-2 border-[#17131f] px-4 py-3 text-[15px] leading-relaxed shadow-[3px_3px_0_#17131f]",
          own ? "rounded-br-md bg-[#7b4dff] text-white" : "rounded-bl-md bg-white text-[#17131f]",
          message.media && "w-full max-w-[26rem] p-2",
        )}
      >
        {message.media && <MediaView media={message.media} />}
        {message.text && <p className={cn("whitespace-pre-wrap break-words", message.media && "px-2 pb-1 pt-3")}>{message.text}</p>}
      </div>
      <div className={cn("mt-2 flex flex-wrap items-center gap-1.5", own ? "justify-end" : "justify-start")}>
        {(["LOL", "WOW", "+1"] as const).map((label) => {
          const reaction = message.reactions.find((item) => item.label === label);
          return (
            <button
              key={label}
              type="button"
              onClick={() => onReact(label)}
              className={cn(
                "rounded-full border px-2 py-1 font-mono text-[10px] font-bold transition hover:-translate-y-0.5 hover:border-[#17131f]",
                reaction ? "border-[#17131f] bg-[#dfff57] text-[#17131f]" : "border-[#d9d3df] bg-transparent text-[#746e7c]",
              )}
              aria-label={`${label} reaction${reaction ? `, ${reaction.memberIds.length} reactions` : ""}`}
            >
              {label}{reaction ? ` ${reaction.memberIds.length}` : ""}
            </button>
          );
        })}
      </div>
    </motion.article>
  );
}

function Launcher({
  initialMode,
  initialCode,
  onStart,
  onClose,
}: {
  initialMode: RoomMode;
  initialCode: string;
  onStart: (mode: RoomMode, name: string, code: string, roomName: string, vibe: Vibe) => void;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<RoomMode>(initialMode);
  const [name, setName] = useState("");
  const [code, setCode] = useState(cleanRoomCode(initialCode));
  const [roomName, setRoomName] = useState("");
  const [vibe, setVibe] = useState<Vibe>("lime");
  const [formError, setFormError] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setFormError("Pick a display name first. No email, no account, no problem.");
      return;
    }
    if (mode === "join" && code.length !== 6) {
      setFormError("Enter the full 6-character room code.");
      return;
    }
    setFormError("");
    onStart(mode, name, code, roomName, vibe);
  };

  return (
    <div className="grid min-h-dvh bg-[#f6f2e9] lg:grid-cols-[0.9fr_1.1fr]">
      <div className="relative hidden overflow-hidden bg-[#7b4dff] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <Logo light />
        <div className="relative z-10">
          <p className="mb-5 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#dfff57]">No receipts. Just real ones.</p>
          <h2 className="max-w-xl font-display text-[clamp(3.5rem,6vw,7rem)] uppercase leading-[0.83] tracking-[-0.065em]">
            Enter.<br />Spill.<br /><span className="text-[#dfff57]">Poof.</span>
          </h2>
        </div>
        <div className="relative z-10 flex items-center gap-3 text-sm font-semibold">
          <ShieldCheck className="h-5 w-5 text-[#dfff57]" />
          Messages live in browser memory, not a chat database.
        </div>
        <div className="pop-grid absolute inset-0 opacity-20" />
        <div className="absolute -right-16 top-[18%] h-56 w-56 rotate-12 rounded-[3rem] border-[3px] border-[#17131f] bg-[#ff78b7] shadow-[12px_12px_0_#17131f]" />
        <PoofMark className="absolute -bottom-8 right-16 h-48 w-48 rotate-12 text-[#dfff57]" />
      </div>

      <div className="flex min-h-dvh flex-col p-5 sm:p-8 lg:p-12">
        <div className="flex items-center justify-between">
          <Logo />
          <button type="button" onClick={onClose} className="icon-button" aria-label="Close room setup"><X /></button>
        </div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="mx-auto my-auto w-full max-w-xl py-10">
          <div className="mb-8">
            <span className="eyebrow bg-[#ffd93d] text-[#17131f]">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ff4fa3]" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#ff4fa3]" />
              </span>
              Zero account required
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-[0.88] tracking-[-0.065em] sm:text-6xl">Where are we<br />heading?</h1>
          </div>
          <div className="mb-7 grid grid-cols-2 rounded-2xl border-2 border-[#17131f] bg-[#e9e3d9] p-1.5">
            {(["create", "join"] as const).map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => { setMode(item); setFormError(""); }}
                className={cn("relative rounded-xl px-4 py-3 text-sm font-extrabold uppercase tracking-wide", mode === item ? "text-white" : "text-[#17131f] hover:bg-white/60")}
              >
                {mode === item && <motion.span layoutId="launcher-tab" className="absolute inset-0 rounded-xl bg-[#17131f]" />}
                <span className="relative">{item === "create" ? "Make a room" : "Join a room"}</span>
              </button>
            ))}
          </div>
          <form onSubmit={submit} className="space-y-5">
            <label className="block">
              <span className="form-label">Your display name</span>
              <input autoFocus value={name} onChange={(event) => setName(event.target.value)} maxLength={20} placeholder="e.g. lorekeeper" className="pop-input" autoComplete="nickname" />
              <span className="mt-2 block text-xs text-[#746e7c]">Only people in your room see this. It disappears too.</span>
            </label>
            <AnimatePresence mode="wait" initial={false}>
              {mode === "create" ? (
                <motion.div key="create" initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 18 }} className="space-y-5">
                  <label className="block">
                    <span className="form-label">Room name <span className="font-normal text-[#746e7c]">(optional)</span></span>
                    <input value={roomName} onChange={(event) => setRoomName(event.target.value)} maxLength={32} placeholder="after party debrief" className="pop-input" />
                  </label>
                  <fieldset>
                    <legend className="form-label">Pick the room energy</legend>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {vibes.map((item) => (
                        <button
                          type="button"
                          key={item.id}
                          onClick={() => setVibe(item.id)}
                          className={cn("flex items-center gap-2 rounded-xl border-2 px-3 py-3 text-left text-xs font-bold transition", vibe === item.id ? "border-[#17131f] bg-white shadow-[3px_3px_0_#17131f]" : "border-transparent hover:border-[#c9c1ce]")}
                        >
                          <span className="h-5 w-5 shrink-0 rounded-full border-2 border-[#17131f]" style={{ backgroundColor: item.color }} />
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                </motion.div>
              ) : (
                <motion.label key="join" initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }} className="block">
                  <span className="form-label">The 6-character room code</span>
                  <input
                    value={code}
                    onChange={(event) => setCode(cleanRoomCode(event.target.value))}
                    placeholder="K7MP2Q"
                    className="pop-input font-mono text-2xl font-bold uppercase tracking-[0.3em]"
                    autoCapitalize="characters"
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <span className="mt-2 block text-xs text-[#746e7c]">The host must still be in the room for you to join.</span>
                </motion.label>
              )}
            </AnimatePresence>
            {formError && <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} role="alert" className="rounded-xl border-2 border-[#d84545] bg-[#fff0ee] p-3 text-sm font-semibold text-[#9f2828]">{formError}</motion.p>}
            <button type="submit" className="chunky-button group w-full justify-between bg-[#dfff57] px-6 py-4 text-base shadow-[6px_6px_0_#17131f] hover:shadow-[2px_2px_0_#17131f]">
              {mode === "create" ? "Create my private room" : "Enter the room"}
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </button>
          </form>
          <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-[#746e7c]">
            <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0" />
            Leaving wipes the room for everyone. Online rooms use WebRTC; a public signaling service only helps browsers find each other.
          </p>
        </motion.div>
      </div>
    </div>
  );
}

function Connecting({ onCancel }: { onCancel: () => void }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#7b4dff] p-6 text-center text-white">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 8, repeat: Infinity, ease: "linear" }}><PoofMark className="h-28 w-28 text-[#dfff57]" /></motion.div>
      <LoaderCircle className="mt-10 h-6 w-6 animate-spin text-[#dfff57]" />
      <h1 className="mt-5 font-display text-5xl font-extrabold leading-[0.88] tracking-[-0.065em] sm:text-7xl">Finding the vibe</h1>
      <p className="mt-4 max-w-md text-white/75">Checking this browser first, then making a direct peer-to-peer connection.</p>
      <button type="button" onClick={onCancel} className="mt-8 rounded-full border-2 border-white/40 px-5 py-2.5 text-sm font-bold hover:bg-white hover:text-[#17131f]">Cancel</button>
    </div>
  );
}

function EndScreen({ error, reason, onRetry, onClose }: { error?: string; reason?: string; onRetry: () => void; onClose: () => void }) {
  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#dfff57] p-6 text-center text-[#17131f]">
      <div className="pop-grid absolute inset-0 opacity-30" />
      <motion.div initial={{ opacity: 0, scale: 0.8, rotate: -5 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} className="relative z-10 max-w-2xl">
        <PoofMark className="mx-auto h-24 w-24 text-[#ff78b7] drop-shadow-[5px_5px_0_#17131f]" />
        <p className="mt-7 font-mono text-xs font-bold uppercase tracking-[0.2em]">{error ? "Connection interrupted" : "Chat successfully vanished"}</p>
        <h1 className="mt-4 font-display text-[clamp(4.5rem,12vw,9rem)] font-extrabold leading-[0.88] tracking-[-0.065em]">{error ? "BRB?" : "Poof!"}</h1>
        <p className="mx-auto mt-6 max-w-lg text-base font-semibold leading-relaxed sm:text-lg">{error || reason}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={onRetry} className="chunky-button justify-center bg-[#7b4dff] px-6 py-4 text-[15px] text-white shadow-[6px_6px_0_#17131f] hover:shadow-[2px_2px_0_#17131f]">{error ? "Try again" : "Start fresh"}<ArrowRight className="h-5 w-5" /></button>
          <button type="button" onClick={onClose} className="chunky-button justify-center bg-white px-6 py-4 text-[15px] shadow-[6px_6px_0_#17131f] hover:bg-[#ffd84d] hover:shadow-[2px_2px_0_#17131f]">Back to the site</button>
        </div>
        {!error && <p className="mt-6 font-mono text-xs uppercase tracking-wider">Not cached. Not saved. Not our business.</p>}
      </motion.div>
    </div>
  );
}

export default function RoomExperience({
  room,
  initialMode,
  initialCode = "",
  onClose,
}: {
  room: ReturnType<typeof usePoofRoom>;
  initialMode: RoomMode;
  initialCode?: string;
  onClose: () => void;
}) {
  const { state } = room;
  const [draft, setDraft] = useState("");
  const [media, setMedia] = useState<SharedMedia | null>(null);
  const [mediaError, setMediaError] = useState("");
  const [attachOpen, setAttachOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkKind, setLinkKind] = useState<MediaKind>("image");
  const [wipeConfirm, setWipeConfirm] = useState(false);
  const [toast, setToast] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const typingTimeout = useRef<number | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
  }, [state.messages, state.typingNames, reduceMotion]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (state.phase !== "active") {
      if (media?.source === "upload" && media.url.startsWith("blob:")) URL.revokeObjectURL(media.url);
      setMedia(null);
      setDraft("");
      setAttachOpen(false);
      setLinkOpen(false);
      setWipeConfirm(false);
    }
  }, [state.phase]);

  useEffect(() => () => {
    if (typingTimeout.current) window.clearTimeout(typingTimeout.current);
  }, []);

  useEffect(() => {
    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (linkOpen) setLinkOpen(false);
      else if (attachOpen) setAttachOpen(false);
      else if (wipeConfirm) setWipeConfirm(false);
      else if (state.phase === "active") setWipeConfirm(true);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [attachOpen, linkOpen, state.phase, wipeConfirm]);

  const showToast = (message: string) => setToast(message);
  const roomUrl = `${window.location.origin}${window.location.pathname}?room=${state.code}`;

  const copyCode = async () => {
    try {
      await copyText(displayRoomCode(state.code));
      showToast("Room code copied");
    } catch {
      showToast(`Your room code is ${displayRoomCode(state.code)}`);
    }
  };

  const shareRoom = async () => {
    const data = { title: "You’re invited to my POOF room", text: `Join “${state.roomName}” with code ${displayRoomCode(state.code)}. Leaving wipes the chat.`, url: roomUrl };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await copyText(`${data.text}\n${data.url}`);
        showToast("Invite copied to clipboard");
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError") showToast("Copy the code to invite your people");
    }
  };

  const submitMessage = (event?: FormEvent) => {
    event?.preventDefault();
    if (!draft.trim() && !media) return;
    if (room.sendMessage(draft, media || undefined)) {
      if (media?.source === "upload" && !state.isHost && media.url.startsWith("blob:")) URL.revokeObjectURL(media.url);
      setDraft("");
      setMedia(null);
      setMediaError("");
      room.sendTyping(false);
    }
  };

  const handleDraft = (value: string) => {
    setDraft(value);
    room.sendTyping(Boolean(value.trim()));
    if (typingTimeout.current) window.clearTimeout(typingTimeout.current);
    typingTimeout.current = window.setTimeout(() => room.sendTyping(false), 1800);
  };

  const handleComposerKey = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitMessage();
    }
  };

  const uploadFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setAttachOpen(false);
    setMediaError("");
    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");
    if (!isImage && !isVideo) {
      setMediaError("Choose an image, GIF, or video file.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setMediaError("That file is over 2 MB. Compress it or share a direct media link instead.");
      return;
    }
    if (media?.source === "upload" && media.url.startsWith("blob:")) URL.revokeObjectURL(media.url);
    setMedia({
      kind: file.type === "image/gif" ? "gif" : isVideo ? "video" : "image",
      url: URL.createObjectURL(file),
      name: file.name,
      mime: file.type,
      data: file,
      source: "upload",
    });
  };

  const addMediaLink = (event: FormEvent) => {
    event.preventDefault();
    setMediaError("");
    try {
      const url = new URL(linkUrl.trim());
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error("Unsupported protocol");
      if (media?.source === "upload" && media.url.startsWith("blob:")) URL.revokeObjectURL(media.url);
      setMedia({ kind: linkKind, url: url.toString(), name: linkKind === "gif" ? "Shared GIF" : linkKind === "video" ? "Shared video" : "Shared image", source: "link" });
      setLinkOpen(false);
      setLinkUrl("");
    } catch {
      setMediaError("Use a complete direct http(s) link to an image, GIF, or video file.");
      setLinkOpen(false);
    }
  };

  if (state.phase === "idle") {
    return <Launcher initialMode={initialMode} initialCode={initialCode} onStart={room.start} onClose={onClose} />;
  }
  if (state.phase === "connecting") return <Connecting onCancel={room.cancel} />;
  if (state.phase === "error") return <EndScreen error={state.error} onRetry={room.cancel} onClose={onClose} />;
  if (state.phase === "closed") return <EndScreen reason={state.closeReason} onRetry={room.cancel} onClose={onClose} />;

  const accent = vibeColors[state.vibe];

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#f6f2e9] text-[#17131f]">
      <header className="relative z-30 flex h-[72px] shrink-0 items-center justify-between border-b-2 border-[#17131f] bg-white px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3 sm:gap-5">
          <Logo compact={false} />
          <div className="hidden h-8 w-0.5 bg-[#ded8e2] sm:block" />
          <div className="hidden min-w-0 sm:block">
            <p className="truncate text-sm font-extrabold">{state.roomName || `Room ${displayRoomCode(state.code)}`}</p>
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#746e7c]">
              <span className={cn("h-2 w-2 rounded-full", state.connection === "p2p" ? "bg-[#39a96b]" : "bg-[#f5a623]")} />
              {state.connection === "p2p" ? "Direct P2P room" : "This-browser room"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={shareRoom} className="hidden rounded-full border-2 border-[#17131f] px-4 py-2 text-xs font-extrabold uppercase tracking-wide transition hover:bg-[#dfff57] sm:flex sm:items-center sm:gap-2"><Share2 className="h-4 w-4" />Invite</button>
          <button type="button" onClick={() => setWipeConfirm(true)} className="flex items-center gap-2 rounded-full bg-[#17131f] px-3.5 py-2.5 text-xs font-extrabold uppercase tracking-wide text-white transition hover:bg-[#d84545] sm:px-4"><Trash2 className="h-4 w-4" /><span className="hidden sm:inline">Leave + wipe</span><span className="sm:hidden">Wipe</span></button>
        </div>
      </header>

      {state.notice && (
        <div className="relative z-20 flex shrink-0 items-center justify-center gap-2 border-b-2 border-[#17131f] bg-[#fff0a8] px-4 py-2 text-center text-xs font-semibold">
          <Radio className="h-4 w-4 shrink-0" />{state.notice}
        </div>
      )}

      <div className="grid min-h-0 flex-1 lg:grid-cols-[280px_1fr]">
        <aside className="hidden min-h-0 flex-col overflow-y-auto border-r-2 border-[#17131f] bg-[#ede7dc] p-5 lg:flex">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#746e7c]">Your secret handshake</p>
          <button type="button" onClick={copyCode} className="mt-3 flex w-full items-center justify-between rounded-2xl border-2 border-[#17131f] bg-white p-4 text-left shadow-[4px_4px_0_#17131f] transition hover:-translate-y-0.5">
            <span className="font-mono text-2xl font-black tracking-[0.08em]">{displayRoomCode(state.code)}</span><Copy className="h-5 w-5" />
          </button>
          <button type="button" onClick={shareRoom} className="mt-4 flex items-center justify-center gap-2 rounded-xl border-2 border-[#17131f] py-2.5 text-xs font-extrabold uppercase hover:bg-[#dfff57]"><Share2 className="h-4 w-4" />Share invite</button>
          <div className="mt-8 flex items-center justify-between">
            <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide"><Users className="h-4 w-4" />In the room</p>
            <span className="rounded-full border border-[#17131f] px-2 py-0.5 font-mono text-[10px] font-bold">{state.members.length}/8</span>
          </div>
          <div className="mt-3 space-y-2">
            <AnimatePresence initial={false}>
              {state.members.map((member, index) => (
                <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} key={member.id} className="flex items-center gap-3 rounded-xl bg-white/65 p-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-[#17131f] font-display text-sm" style={{ backgroundColor: [accent, "#ff78b7", "#82d9ff", "#ff8a54"][index % 4] }}>{member.name.slice(0, 1).toUpperCase()}</span>
                  <span className="min-w-0 flex-1 truncate text-sm font-bold">{member.name}{member.id === state.members.find((item) => item.isHost)?.id && " (host)"}</span>
                  <span className="h-2 w-2 rounded-full bg-[#39a96b]" />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div className="mt-auto pt-8">
            <div className="rounded-2xl border-2 border-dashed border-[#9e95a5] p-4">
              <ShieldCheck className="h-6 w-6 text-[#7b4dff]" />
              <p className="mt-2 text-sm font-extrabold">Memory only. Seriously.</p>
              <p className="mt-1 text-xs leading-relaxed text-[#746e7c]">Refresh and your copy is gone. Leave and the whole room is wiped for everyone. At most 120 recent messages stay in memory.</p>
            </div>
          </div>
        </aside>

        <main className="relative flex min-h-0 flex-col">
          <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6 sm:px-8">
            <div className="mx-auto flex max-w-3xl flex-col gap-6">
              <div className="mx-auto flex max-w-md flex-col items-center text-center">
                <span className="grid h-12 w-12 place-items-center rounded-2xl border-2 border-[#17131f] shadow-[3px_3px_0_#17131f]" style={{ backgroundColor: accent }}><LockKeyhole className="h-5 w-5" /></span>
                <h1 className="mt-3 font-display text-2xl font-extrabold leading-[0.88] tracking-[-0.065em]">{state.roomName || "The room is open"}</h1>
                <p className="mt-2 text-xs leading-relaxed text-[#746e7c]">Code <button onClick={copyCode} className="font-mono font-bold text-[#17131f] underline underline-offset-2">{displayRoomCode(state.code)}</button> · Say what you need to say. Nothing here is being archived.</p>
              </div>
              {state.messages.length === 0 && (
                <div className="mx-auto w-full max-w-md py-4 text-center">
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#746e7c]">Break the ice</p>
                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    {["what's the lore?", "drop the fit pics", "I have a meme"].map((suggestion) => (
                      <button key={suggestion} type="button" onClick={() => setDraft(suggestion)} className="rounded-full border-2 border-[#17131f] bg-white px-3 py-2 text-xs font-bold shadow-[2px_2px_0_#17131f] transition hover:-translate-y-0.5 hover:bg-[#dfff57]">{suggestion}</button>
                    ))}
                  </div>
                </div>
              )}
              <AnimatePresence initial={false}>
                {state.messages.map((message) => (
                  <MessageBubble key={message.id} message={message} own={message.senderId === state.clientId} onReact={(label) => room.reactToMessage(message.id, label)} />
                ))}
              </AnimatePresence>
              {state.typingNames.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 text-xs font-semibold text-[#746e7c]">
                  <span className="flex gap-1">{[0, 1, 2].map((dot) => <motion.span key={dot} className="h-1.5 w-1.5 rounded-full bg-[#7b4dff]" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.8, repeat: Infinity, delay: dot * 0.12 }} />)}</span>
                  {state.typingNames.join(", ")} {state.typingNames.length === 1 ? "is" : "are"} typing
                </motion.div>
              )}
            </div>
          </div>

          <div className="relative z-20 shrink-0 border-t-2 border-[#17131f] bg-white px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
            <div className="mx-auto max-w-3xl">
              <AnimatePresence>
                {media && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div className="mb-3 flex items-center gap-3 rounded-xl border-2 border-[#17131f] bg-[#ede7dc] p-2.5">
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-[#17131f] bg-white">
                        {media.kind === "video" ? <video src={media.url} className="h-full w-full object-cover" muted /> : <img src={media.url} alt="Attachment preview" className="h-full w-full object-cover" />}
                      </div>
                      <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{media.name}</p><p className="text-[11px] uppercase tracking-wide text-[#746e7c]">{media.kind} · {media.source === "upload" ? "ready to send" : "direct link"}</p></div>
                      <button type="button" onClick={() => { if (media.source === "upload" && media.url.startsWith("blob:")) URL.revokeObjectURL(media.url); setMedia(null); }} className="icon-button h-9 w-9" aria-label="Remove attachment"><X className="h-4 w-4" /></button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              {mediaError && <p role="alert" className="mb-2 rounded-lg bg-[#fff0ee] px-3 py-2 text-xs font-semibold text-[#9f2828]">{mediaError}</p>}
              <form onSubmit={submitMessage} className="flex items-end gap-2">
                <div className="relative">
                  <button type="button" onClick={() => setAttachOpen((open) => !open)} className={cn("grid h-12 w-11 shrink-0 place-items-center rounded-xl border-2 border-[#17131f] transition hover:bg-[#dfff57]", attachOpen && "bg-[#dfff57]")} aria-label="Add image, GIF, or video" aria-expanded={attachOpen}><Paperclip className="h-5 w-5" /></button>
                  <AnimatePresence>
                    {attachOpen && (
                      <motion.div initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.96 }} className="absolute bottom-[60px] left-0 w-64 origin-bottom-left rounded-2xl border-2 border-[#17131f] bg-white p-2 shadow-[5px_5px_0_#17131f]">
                        <button type="button" onClick={() => fileInputRef.current?.click()} className="flex w-full items-center gap-3 rounded-xl p-3 text-left hover:bg-[#ede7dc]"><span className="grid h-9 w-9 place-items-center rounded-lg bg-[#ff78b7]"><Upload className="h-4 w-4" /></span><span><span className="block text-sm font-extrabold">Upload a file</span><span className="block text-[11px] text-[#746e7c]">Image, GIF or video · max 2 MB</span></span></button>
                        <button type="button" onClick={() => { setAttachOpen(false); setLinkOpen(true); }} className="flex w-full items-center gap-3 rounded-xl p-3 text-left hover:bg-[#ede7dc]"><span className="grid h-9 w-9 place-items-center rounded-lg bg-[#82d9ff]"><Link2 className="h-4 w-4" /></span><span><span className="block text-sm font-extrabold">Paste a media link</span><span className="block text-[11px] text-[#746e7c]">Direct image, GIF or video URL</span></span></button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <input ref={fileInputRef} type="file" accept="image/*,video/*,.gif" onChange={uploadFile} className="hidden" />
                </div>
                <textarea
                  value={draft}
                  onChange={(event) => handleDraft(event.target.value)}
                  onKeyDown={handleComposerKey}
                  onBlur={() => room.sendTyping(false)}
                  rows={1}
                  maxLength={1200}
                  placeholder="Say it before it poofs…"
                  className="max-h-32 min-h-12 flex-1 resize-none rounded-xl border-2 border-[#17131f] bg-[#f6f2e9] px-4 py-3 text-[15px] outline-none placeholder:text-[#8a8390] focus:bg-white focus:shadow-[3px_3px_0_#dfff57]"
                  aria-label="Message"
                />
                <button type="submit" disabled={!draft.trim() && !media} className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 border-[#17131f] bg-[#7b4dff] text-white shadow-[3px_3px_0_#17131f] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none" aria-label="Send message"><ArrowUp className="h-5 w-5" /></button>
              </form>
              <p className="mt-2 hidden text-center text-[10px] font-medium text-[#8a8390] sm:block">Enter to send · Shift + Enter for a new line · Leaving wipes this room for everyone</p>
            </div>
          </div>
        </main>
      </div>

      <button type="button" onClick={copyCode} className="fixed bottom-[104px] left-3 z-10 flex items-center gap-2 rounded-full border-2 border-[#17131f] bg-[#dfff57] px-3 py-2 font-mono text-xs font-bold shadow-[3px_3px_0_#17131f] lg:hidden"><Copy className="h-3.5 w-3.5" />{displayRoomCode(state.code)}</button>

      <AnimatePresence>
        {linkOpen && (
          <motion.div className="fixed inset-0 z-50 grid place-items-end bg-[#17131f]/60 p-0 backdrop-blur-sm sm:place-items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setLinkOpen(false); }}>
            <motion.form onSubmit={addMediaLink} initial={{ opacity: 0, y: 60, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 40 }} className="w-full max-w-lg rounded-t-[2rem] border-2 border-[#17131f] bg-[#f6f2e9] p-6 shadow-[8px_8px_0_#17131f] sm:rounded-[2rem]">
              <div className="flex items-start justify-between"><div><p className="eyebrow"><Link2 className="h-3.5 w-3.5" />Media drop</p><h2 className="mt-3 font-display text-3xl uppercase tracking-[-0.04em]">Paste the direct link</h2></div><button type="button" onClick={() => setLinkOpen(false)} className="icon-button" aria-label="Close media link"><X /></button></div>
              <label className="mt-6 block"><span className="form-label">Image, GIF, or video URL</span><input autoFocus value={linkUrl} onChange={(event) => setLinkUrl(event.target.value)} placeholder="https://example.com/meme.gif" className="pop-input" type="url" required /></label>
              <fieldset className="mt-5"><legend className="form-label">What is it?</legend><div className="grid grid-cols-3 gap-2">{(["image", "gif", "video"] as const).map((kind) => <button type="button" key={kind} onClick={() => setLinkKind(kind)} className={cn("flex items-center justify-center gap-2 rounded-xl border-2 px-3 py-3 text-xs font-extrabold uppercase", linkKind === kind ? "border-[#17131f] bg-[#dfff57] shadow-[2px_2px_0_#17131f]" : "border-[#c9c1ce] bg-white")}>{kind === "image" ? <ImageIcon className="h-4 w-4" /> : kind === "gif" ? <FileImage className="h-4 w-4" /> : <Film className="h-4 w-4" />}{kind}</button>)}</div></fieldset>
              <p className="mt-4 text-xs leading-relaxed text-[#746e7c]">Use a direct media file URL, not a social post or webpage. The other site must allow your browser to load it.</p>
              <button type="submit" className="chunky-button mt-5 w-full justify-center bg-[#7b4dff] px-6 py-4 text-[15px] text-white shadow-[4px_4px_0_#17131f]"><Plus className="h-5 w-5" />Attach media</button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {wipeConfirm && (
          <motion.div className="fixed inset-0 z-50 grid place-items-center bg-[#17131f]/70 p-5 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div role="alertdialog" aria-modal="true" aria-labelledby="wipe-title" initial={{ opacity: 0, scale: 0.85, rotate: -3 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.9 }} className="w-full max-w-md rounded-[2rem] border-[3px] border-[#17131f] bg-[#ff8a8a] p-6 text-center shadow-[8px_8px_0_#dfff57] sm:p-8">
              <Trash2 className="mx-auto h-10 w-10" />
              <h2 id="wipe-title" className="mt-4 font-display text-4xl uppercase leading-none tracking-[-0.045em]">Make it all poof?</h2>
              <p className="mt-4 text-sm font-semibold leading-relaxed">This closes the room and deletes every message and attachment for everyone. There is no undo. That’s the point.</p>
              <div className="mt-7 grid gap-3 sm:grid-cols-2"><button type="button" autoFocus onClick={() => setWipeConfirm(false)} className="chunky-button w-full justify-center bg-white px-5 py-3.5 text-sm shadow-[4px_4px_0_#17131f]">Keep chatting</button><button type="button" onClick={() => { setWipeConfirm(false); room.leaveAndWipe(); }} className="chunky-button w-full justify-center bg-[#17131f] px-5 py-3.5 text-sm text-white shadow-[4px_4px_0_#dfff57]">Yes, wipe it</button></div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && <motion.div initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }} role="status" className="fixed bottom-28 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border-2 border-[#17131f] bg-[#dfff57] px-5 py-3 text-sm font-extrabold shadow-[4px_4px_0_#17131f]"><Check className="h-4 w-4" />{toast}</motion.div>}
      </AnimatePresence>
    </div>
  );
}
