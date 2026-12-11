import { useCallback, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import Hero from "./components/Hero";
import RoomExperience from "./components/RoomExperience";
import SiteHeader from "./components/SiteHeader";
import VanishScene from "./components/VanishScene";
import { FAQ, Features, FinalCTA, Footer, MediaShowcase, Privacy, Steps, Ticker, UseCases } from "./components/Sections";
import { usePoofRoom } from "./hooks/usePoofRoom";
import { cleanRoomCode, type RoomMode } from "./lib/roomTypes";

interface RoomSession {
  mode: RoomMode;
  code: string;
}

function invitedSession(): RoomSession | null {
  const code = cleanRoomCode(new URLSearchParams(window.location.search).get("room") || "");
  return code.length === 6 ? { mode: "join", code } : null;
}

export default function App() {
  const room = usePoofRoom();
  const [session, setSession] = useState<RoomSession | null>(invitedSession);
  const reduceMotion = useReducedMotion();

  const openRoom = useCallback((mode: RoomMode) => {
    room.cancel();
    setSession({ mode, code: "" });
  }, [room.cancel]);

  const closeRoom = useCallback(() => {
    room.cancel();
    setSession(null);
    const url = new URL(window.location.href);
    if (url.searchParams.has("room")) {
      url.searchParams.delete("room");
      window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
    }
  }, [room.cancel]);

  return (
    <MotionConfig reducedMotion="user">
    <>
      <div id="top" className="overflow-clip">
        <SiteHeader onOpenRoom={openRoom} />
        <main>
          <Hero onOpenRoom={openRoom} />
          <Ticker />
          <VanishScene />
          <Features />
          <MediaShowcase onOpenRoom={openRoom} />
          <UseCases />
          <Privacy />
          <Steps onOpenRoom={openRoom} />
          <FAQ />
          <FinalCTA onOpenRoom={openRoom} />
        </main>
        <Footer onOpenRoom={openRoom} />
      </div>
      <AnimatePresence>
        {session && (
          <motion.div
            key="room-experience"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, clipPath: "inset(100% 0 0 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0% 0 0 0)" }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: reduceMotion ? 0.15 : 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[100]"
          >
            <RoomExperience room={room} initialMode={session.mode} initialCode={session.code} onClose={closeRoom} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
    </MotionConfig>
  );
}
