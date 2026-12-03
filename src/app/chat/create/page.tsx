"use client";
import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { vibeThemes } from "@/lib/chat/theme";
import { sanitizeDisplayName, sanitizeRoomCode } from "@/lib/security";
import { toast } from "sonner";
import { saveUserSession, getSavedUserPreferences, createRoomUrl } from "@/lib/session";

const avatars: string[] = ["😊","😎","🤔","😃","😄","🥳","🤗","😋","🙃","😌","🤓","😏","👋","🔥","⭐","🎯","🚀","💫","✨","🌟"];

const roomVibes: { emoji: string; label: string }[] = [
  { emoji: "💬", label: "General Chat" },
  { emoji: "🌌", label: "Night Chill" },
  { emoji: "🎮", label: "Neon Cyber" },
  { emoji: "🐣", label: "Meme Room" },
  { emoji: "🧋", label: "Cozy Aesthetic" },
  { emoji: "🎧", label: "Lo-Fi" },
  { emoji: "📘", label: "Focus Study" },
  { emoji: "🎨", label: "Creative Studio" },
  { emoji: "🌿", label: "Nature Calm" },
  { emoji: "🏖️", label: "Beach Sunset" },
  { emoji: "✨", label: "Minimal" },
  { emoji: "❤️", label: "Romantic" },
  { emoji: "🔥", label: "Hot Topics" }
];

// Component that handles search params
function CreateRoomContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [room, setRoom] = useState("");
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("😊");
  const [vibe, setVibe] = useState("💬");
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [showVibePicker, setShowVibePicker] = useState(false);
  const roomInputRef = useRef<HTMLInputElement|null>(null);
  
  const theme = vibeThemes[vibe] || vibeThemes['💬'];
  const accent = theme.accent;

  // Allow next-themes to control dark mode; no manual class toggling here.
  // This prevents conflicts where light selectors override dark.

  useEffect(() => {
    const { name: savedName, avatar: savedAvatar } = getSavedUserPreferences();
    if (savedName) setName(savedName);
    if (savedAvatar) setAvatar(savedAvatar);
    
    // Handle join room from URL parameter
    const joinRoomId = sanitizeRoomCode(searchParams.get('join'));
    if (joinRoomId) {
      setRoom(joinRoomId);
      fetch(`/api/chat/room?roomCode=${encodeURIComponent(joinRoomId)}`)
        .then(async (res) => {
          if (!res.ok) return;
          const data = await res.json();
          if (data.room?.vibe) {
            setVibe(data.room.vibe);
          }
        })
        .catch(() => null);
      toast.info(`Ready to join room ${joinRoomId}! Enter your name and click "Join Room".`, {
        icon: '🚀',
        duration: 4000
      });
    }
  }, [searchParams]);

  function generateRoomId() {
    return Math.floor(10000 + Math.random() * 90000).toString();
  }

  async function persistRoomVibe(roomId: string, selectedVibe: string) {
    try {
      await fetch('/api/chat/room', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomCode: roomId, vibe: selectedVibe }),
      });
    } catch {
      // Non-fatal; WebSocket join will also sync the room vibe
    }
  }

  function go(roomId: string, effectiveName: string, selectedVibe = vibe) {
    saveUserSession({
      name: effectiveName,
      avatar,
      vibe: selectedVibe,
      roomId
    });
    router.push(createRoomUrl(roomId));
  }

  async function createAndJoin() {
    const effectiveName = sanitizeDisplayName(name);
    const roomId = generateRoomId();
    setRoom(roomId);
    await persistRoomVibe(roomId, vibe);
    go(roomId, effectiveName, vibe);
  }

  async function joinExisting() {
    const roomId = sanitizeRoomCode(room);
    if (!roomId) {
      toast.error("Please enter a valid 3-32 character Room ID to join");
      roomInputRef.current?.focus();
      return;
    }
    
    const effectiveName = sanitizeDisplayName(name);
    
    try {
      const response = await fetch(`/api/chat/room?roomCode=${encodeURIComponent(roomId)}`);
      
      if (response.ok) {
        const data = await response.json();
        const roomVibe = data.room?.vibe || vibe;
        
        if (roomVibe !== vibe) {
          toast.info(`Joining room with ${roomVibe} vibe`);
          setVibe(roomVibe);
        }
        
        go(roomId, effectiveName, roomVibe);
      } else if (response.status === 404) {
        await persistRoomVibe(roomId, vibe);
        toast.success("Creating new room with your selected vibe");
        go(roomId, effectiveName, vibe);
      } else {
        toast.error("Failed to check room. Trying to join anyway...");
        go(roomId, effectiveName, vibe);
      }
    } catch (error) {
      console.error("Error checking room:", error);
      toast.error("Failed to check room. Trying to join anyway...");
      go(roomId, effectiveName, vibe);
    }
  }

  return (
    <div className={`relative min-h-screen flex items-center justify-center p-4 vibe-container ${theme.gradientClass} ${theme.animationClass || ''}`}>
      <div 
        aria-hidden 
        className="absolute inset-0 -z-10 bg-no-repeat bg-[length:45%] bg-[right_-60px_bottom_-60px] vibe-wallpaper wallpaper-fade-in" 
        style={{ backgroundImage: theme.wallpaper }} 
      />
      
      <div className="w-full max-w-md space-y-6 rounded-3xl border p-6 shadow-2xl glass-card theme-transition bg-white/95 dark:bg-slate-800/95 border-slate-200 dark:border-slate-600 text-slate-900 dark:text-slate-100">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Start a Chat Room</h1>
          <p className="text-sm text-slate-700 dark:text-slate-300">Choose your vibe and connect with others</p>
        </div>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-100">Your name</label>
            <div className="relative">
              <input
                className="w-full rounded-xl border px-4 py-3 pr-14 outline-none focus:ring-2 transition-all duration-200 text-slate-800 placeholder:text-slate-500 dark:text-slate-100 dark:placeholder:text-slate-400 bg-white/95 dark:bg-slate-800/95 border-slate-200 dark:border-slate-700"
                style={{
                  ['--tw-ring-color' as any]: accent,
                }}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
              />
              <button
                type="button"
                onClick={() => setShowAvatarPicker((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-lg border flex items-center justify-center text-2xl hover:bg-accent/10 transition-colors bg-white/95 dark:bg-slate-700/90"
                aria-label="Choose avatar"
                style={{ borderColor: `${accent}40` }}
              >
                {avatar}
              </button>
            </div>
            {showAvatarPicker && (
              <div className="grid grid-cols-10 gap-1 rounded-xl border p-2 bg-white/95 dark:bg-slate-800/95 backdrop-blur border-slate-200 dark:border-slate-700">
                {avatars.map(a => (
                  <button
                    key={a}
                    onClick={() => { setAvatar(a); setShowAvatarPicker(false); }}
                    className={`h-8 w-8 rounded-md text-xl flex items-center justify-center hover:bg-accent/20 transition-colors ${a===avatar?"bg-accent/30":""}`}
                    aria-label={`Avatar ${a}`}
                    title={`Avatar ${a}`}
                  >{a}</button>
                ))}
              </div>
            )}
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-100">Room vibe</label>
            <button
              type="button"
              onClick={() => setShowVibePicker(v=>!v)}
              className="w-full flex items-center gap-3 rounded-xl border bg-white/95 dark:bg-slate-800/95 backdrop-blur px-4 py-3 hover:bg-accent/5 transition-all shadow-sm text-slate-800 dark:text-slate-100"
              style={{ 
                borderColor: `${accent}80`,
                boxShadow: `0 1px 3px ${accent}10`
              }}
            >
              <span className="text-2xl">{vibe}</span>
              <span className="text-left text-sm text-slate-800 dark:text-slate-100">{roomVibes.find(v=>v.emoji===vibe)?.label}</span>
            </button>
            {showVibePicker && (
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 dark:border-slate-700 p-3 max-h-56 overflow-y-auto bg-white/95 dark:bg-slate-800/95 backdrop-blur chat-scroll shadow-lg">
                {roomVibes.map(vb => {
                  const vibeTheme = vibeThemes[vb.emoji] || vibeThemes['💬'];
                  const isSelected = vb.emoji === vibe;
                  return (
                    <button 
                      key={vb.emoji} 
                      onClick={()=>{setVibe(vb.emoji); setShowVibePicker(false);}} 
                      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:scale-[1.02] transition-all duration-200 relative overflow-hidden shadow-sm ${isSelected ? "border-2" : "border"}`}
                      style={{ 
                        borderColor: isSelected ? vibeTheme.accent : `${vibeTheme.accent}40`,
                        backgroundColor: isSelected ? `${vibeTheme.accent}15` : 'transparent'
                      }}
                    >
                      <div 
                        className={`absolute inset-0 ${isSelected ? 'opacity-15' : 'opacity-8'} dark:opacity-18`} 
                        style={{ 
                          background: `linear-gradient(135deg, ${vibeTheme.accent}15, ${vibeTheme.accent}05)`,
                          backgroundImage: vibeTheme.wallpaper,
                          backgroundSize: '40%',
                          backgroundPosition: 'right bottom',
                          backgroundRepeat: 'no-repeat'
                        }}
                      />
                      <span className="text-xl relative z-10 drop-shadow-sm filter contrast-110">{vb.emoji}</span>
                      <span className={`relative z-10 font-medium ${isSelected ? 'font-semibold' : ''} text-slate-800 dark:text-slate-100 transition-colors`}>
                        {vb.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-100">Room ID (to join existing)</label>
            <input
              className="w-full rounded-xl border bg-white/95 dark:bg-slate-800/95 backdrop-blur px-4 py-3 outline-none focus:ring-2 transition-all duration-200 text-slate-800 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 border-slate-200 dark:border-slate-700"
              style={{ 
                ['--tw-ring-color' as any]: accent
              }}
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && room.trim()) joinExisting(); }}
              maxLength={32}
              placeholder="Enter room ID to join"
              ref={roomInputRef}
            />
          </div>
          
          <div className="flex gap-3 pt-2">
            <button
              onClick={createAndJoin}
              type="button"
              className="flex-1 rounded-xl border px-4 py-3 text-sm font-medium accent-button transition-all hover:bg-accent/10 text-slate-900 dark:text-slate-100"
              style={{ borderColor: `${accent}60` }}
            >
              Generate New Room
            </button>
            <button
              disabled={!room.trim()}
              onClick={joinExisting}
              className="flex-1 rounded-xl px-4 py-3 text-sm font-semibold accent-button disabled:opacity-40 text-white transition-all"
              style={{ backgroundColor: accent }}
            >
              Join Room
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Main component with Suspense boundary
export default function CreateRoomPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <div className="text-4xl mb-4">💬</div>
          <div className="text-lg">Loading...</div>
        </div>
      </div>
    }>
      <CreateRoomContent />
    </Suspense>
  );
}
