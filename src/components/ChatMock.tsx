import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

type Msg = { who: string; color: string; text?: string; media?: string; me?: boolean };

const script: Msg[] = [
  { who: "kai", color: "#FF4FA3", text: "ok who's ready for tonight 👀" },
  { who: "you", color: "#C6FF3D", text: "me!! sending the meme rn", me: true },
  { who: "you", color: "#C6FF3D", media: "🐸", me: true },
  { who: "mira", color: "#3DDBFF", text: "LMAOOO I'M SCREAMING 💀💀" },
  { who: "zed", color: "#FFD93D", media: "🎬" },
  { who: "kai", color: "#FF4FA3", text: "everyone leave = chat gone. no receipts 🫡" },
];

export default function ChatMock() {
  const [step, setStep] = useState(0);
  const [poof, setPoof] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const t = setTimeout(
      () => {
        if (poof) {
          setPoof(false);
          setStep(0);
        } else if (step < script.length) {
          setStep((s) => s + 1);
        } else {
          setPoof(true);
        }
      },
      poof ? 2400 : step === script.length ? 2200 : 1300,
    );
    return () => clearTimeout(t);
  }, [step, poof]);

  return (
    <div className="relative w-full max-w-sm overflow-hidden rounded-[1.5rem] border-[3px] border-[#17131f] bg-white shadow-[10px_10px_0_#17131f]">
      {/* header */}
      <div className="flex items-center justify-between border-b-[3px] border-[#17131f] bg-[#7b4dff] px-4 py-3 text-white">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">room code</p>
          <p className="font-mono text-xl font-extrabold tracking-[0.25em]">K7X-9QP</p>
        </div>
        <div className="flex -space-x-2">
          {["#FF4FA3", "#3DDBFF", "#FFD93D", "#C6FF3D"].map((c) => (
            <span key={c} style={{ background: c }} className="h-8 w-8 rounded-full border-[3px] border-[#17131f]" />
          ))}
        </div>
      </div>

      {/* messages */}
      <div className="chat-dots relative flex h-[22rem] flex-col justify-end gap-2.5 overflow-hidden p-4">
        <AnimatePresence>
          {!poof &&
            script.slice(0, step).map((m, i) => (
              <motion.div
                key={i}
                layout
                initial={{ opacity: 0, y: 24, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{
                  opacity: 0,
                  scale: 0,
                  rotate: m.me ? 20 : -20,
                  filter: "blur(8px)",
                  transition: { duration: 0.5, delay: (script.length - i) * 0.05 },
                }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className={`flex flex-col ${m.me ? "items-end" : "items-start"}`}
              >
                <span className="mb-0.5 px-1 text-[11px] font-extrabold text-[#17131f]">{m.who}</span>
                <div
                  style={{ background: m.color }}
                  className={`max-w-[85%] border-[3px] border-[#17131f] px-3.5 py-2 text-sm font-bold text-[#17131f] shadow-[3px_3px_0_#17131f] ${
                    m.me ? "rounded-2xl rounded-br-sm" : "rounded-2xl rounded-bl-sm"
                  }`}
                >
                  {m.media ? (
                    <div className="grid h-20 w-32 place-items-center rounded-lg border-2 border-[#17131f] bg-white text-5xl">
                      {m.media}
                    </div>
                  ) : (
                    m.text
                  )}
                </div>
              </motion.div>
            ))}
        </AnimatePresence>

        <AnimatePresence>
          {poof && (
            <motion.div
              initial={{ opacity: 0, scale: 0.2, rotate: -20 }}
              animate={{ opacity: 1, scale: 1, rotate: -6 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 12 }}
              className="absolute inset-0 grid place-items-center"
            >
              <div className="text-center">
                <div className="text-7xl">💨</div>
                <p className="font-display text-5xl font-extrabold text-[#17131f]">POOF.</p>
                <p className="mt-1 text-sm font-bold text-[#17131f]">chat deleted forever</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!poof && step < script.length && (
          <div className="flex gap-1 pl-1">
            {[0, 1, 2].map((d) => (
              <motion.span
                key={d}
                animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
                transition={{ repeat: Infinity, duration: 0.7, delay: d * 0.15 }}
                className="h-2 w-2 rounded-full bg-[#17131f]"
              />
            ))}
          </div>
        )}
      </div>

      {/* input */}
      <div className="flex items-center gap-2 border-t-[3px] border-[#17131f] bg-[#fff8e7] p-3">
        <span className="grid h-9 w-9 place-items-center rounded-full border-[3px] border-[#17131f] bg-[#ffd93d] text-sm">📎</span>
        <div className="flex-1 rounded-full border-[3px] border-[#17131f] bg-white px-4 py-1.5 text-sm font-semibold text-[#17131f]/40">
          say something…
        </div>
        <span className="grid h-9 w-9 place-items-center rounded-full border-[3px] border-[#17131f] bg-[#ff4fa3] text-sm text-white">➤</span>
      </div>
    </div>
  );
}
