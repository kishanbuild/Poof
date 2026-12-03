"use client";
import { useState, useEffect, useCallback } from "react";
import { vibeThemes } from "@/lib/chat/theme";
import { sanitizeDisplayName, sanitizeRoomCode } from "@/lib/security";
import { toast } from "sonner";
import { saveUserSession, getSavedUserPreferences } from "@/lib/session";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

const avatars: string[] = ["😊","😎","🤔","😃","😄","🥳","🤗","😋","🙃","😌","🤓","😏","👋","🔥","⭐","🎯","🚀","💫","✨","🌟"];

interface RoomJoinPromptProps {
  roomId: string;
  onJoinSuccess: () => void;
}

export default function RoomJoinPrompt({ roomId, onJoinSuccess }: RoomJoinPromptProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("😊");
  const [vibe, setVibe] = useState("💬");
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const theme = vibeThemes[vibe] || vibeThemes['💬'];
  const accent = theme.accent;

  const checkRoomVibe = useCallback(async () => {
    const safeRoom = sanitizeRoomCode(roomId);
    if (!safeRoom) return;
    try {
      const response = await fetch(`/api/chat/room?roomCode=${encodeURIComponent(safeRoom)}`);
      if (response.ok) {
        const data = await response.json();
        if (data.room?.vibe) {
          setVibe(data.room.vibe);
        }
      }
    } catch (error) {
      console.error("Error checking room vibe:", error);
    }
  }, [roomId]);

  useEffect(() => {
    const { name: savedName, avatar: savedAvatar } = getSavedUserPreferences();
    if (savedName) setName(savedName);
    if (savedAvatar) setAvatar(savedAvatar);
    checkRoomVibe();
  }, [checkRoomVibe]);

  async function joinRoom() {
    if (!name.trim()) {
      toast.error("Please enter your name to join the room");
      return;
    }
    const effectiveName = sanitizeDisplayName(name);
    const safeRoom = sanitizeRoomCode(roomId) || roomId;

    setLoading(true);
    
    try {
      // Check if room exists and get its vibe
      const response = await fetch(`/api/chat/room?roomCode=${encodeURIComponent(safeRoom)}`);
      let roomVibe = vibe;
      
      if (response.ok) {
        const data = await response.json();
        if (data.room?.vibe) {
          roomVibe = data.room.vibe;
          if (roomVibe !== vibe) {
            toast.info(`Joining room with ${roomVibe} vibe`);
          }
        }
      }
      
      // Save session
      saveUserSession({
        name: effectiveName,
        avatar,
        vibe: roomVibe,
        roomId: safeRoom
      });
      
      // Small delay to ensure session is saved
      await new Promise(resolve => setTimeout(resolve, 100));
      
      toast.success("Joined room successfully!");
      
      // Call the success callback
      onJoinSuccess();
      
    } catch (error) {
      console.error("Error joining room:", error);
      // Still try to join even if API fails
      saveUserSession({
        name: effectiveName,
        avatar,
        vibe,
        roomId: safeRoom
      });
      
      // Small delay to ensure session is saved
      await new Promise(resolve => setTimeout(resolve, 100));
      
      onJoinSuccess();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 vibe-container ${theme.gradientClass} ${theme.animationClass || ''}`}>
      <div 
        aria-hidden 
        className="absolute inset-0 -z-10 bg-no-repeat bg-[length:45%] bg-[right_-60px_bottom_-60px] vibe-wallpaper wallpaper-fade-in" 
        style={{ backgroundImage: theme.wallpaper }} 
      />
      
      <div className="w-full max-w-md space-y-6 rounded-3xl border p-6 shadow-2xl glass-card theme-transition bg-white/95 dark:bg-slate-800/95 border-slate-200 dark:border-slate-600 text-slate-900 dark:text-slate-100">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => router.push('/')}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight">Join Room</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Room ID: <span className="font-mono font-medium">{roomId}</span>
            </p>
          </div>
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
                onKeyPress={(e) => e.key === 'Enter' && joinRoom()}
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
          
          <div className="pt-2">
            <button
              onClick={joinRoom}
              disabled={loading || !name.trim()}
              className="w-full rounded-xl px-4 py-3 text-sm font-semibold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98]"
              style={{ backgroundColor: accent }}
            >
              {loading ? "Joining..." : "Join Room"}
            </button>
          </div>
          
          <div className="text-center">
            <button
              onClick={() => router.push('/')}
              className="text-sm text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
            >
              ← Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
