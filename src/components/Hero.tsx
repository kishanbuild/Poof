import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, Image as ImageIcon, Plus, ShieldCheck, Sparkles } from "lucide-react";
import type { RoomMode } from "../lib/roomTypes";
import ChatMock from "./ChatMock";

const stickers = [
  { e: "🔥", cls: "left-[2%] top-[8%]", bg: "bg-[#ffd93d]", r: -12, d: 0 },
  { e: "💀", cls: "right-[4%] top-[4%]", bg: "bg-[#3ddbff]", r: 14, d: 0.4 },
  { e: "🫶", cls: "left-[44%] bottom-[2%]", bg: "bg-[#ff4fa3]", r: 8, d: 0.8 },
  { e: "🎮", cls: "right-[2%] bottom-[30%]", bg: "bg-[#c6ff3d]", r: -10, d: 1.2 },
];

function MaskedLine({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <span className={`block overflow-hidden pb-[0.07em] ${className}`}>
      <motion.span
        className="block"
        initial={{ y: "115%", rotate: 3 }}
        animate={{ y: 0, rotate: 0 }}
        transition={{ duration: 0.85, delay, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export default function Hero({ onOpenRoom }: { onOpenRoom: (mode: RoomMode) => void }) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const copyY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : -100]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.85], [1, reduceMotion ? 1 : 0.1]);
  const phoneY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : 210]);
  const phoneScale = useTransform(scrollYProgress, [0, 1], [1, reduceMotion ? 1 : 0.7]);
  const phoneRotate = useTransform(scrollYProgress, [0, 1], [-3, reduceMotion ? -3 : 9]);
  const backdropScale = useTransform(scrollYProgress, [0, 1], [1, reduceMotion ? 1 : 1.35]);

  return (
    <section ref={sectionRef} className="relative min-h-[100svh] overflow-hidden border-b-2 border-[#17131f] bg-[#f6f2e9] pt-28 lg:min-h-[940px] lg:pt-32">
      <div className="pop-grid pointer-events-none absolute inset-0 opacity-45" />
      <motion.div style={{ scale: backdropScale }} className="pointer-events-none absolute -left-36 top-20 h-[32rem] w-[32rem] rounded-full bg-[#dfff57] blur-[1px]" />
      <motion.div
        aria-hidden="true"
        animate={reduceMotion ? undefined : { x: [0, 30, -10, 0], y: [0, -20, 20, 0], rotate: [0, 8, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -right-24 top-16 h-72 w-72 rounded-[42%_58%_67%_33%/45%_36%_64%_55%] bg-[#ff78b7]"
      />
      <div className="pointer-events-none absolute bottom-[4%] left-[42%] hidden h-20 w-20 rotate-12 border-2 border-[#17131f] bg-[#82d9ff] lg:block" />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pb-20 sm:px-6 lg:min-h-[calc(100svh-8rem)] lg:grid-cols-[1.08fr_0.92fr] lg:gap-4 lg:pb-24">
        <motion.div style={{ y: copyY, opacity: copyOpacity }} className="relative z-20 pt-5 lg:pt-0">
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mb-6 flex flex-wrap items-center gap-2">
            <span className="eyebrow bg-[#ffd93d] text-[#17131f]">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ff4fa3]" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#ff4fa3]" />
              </span>
              no accounts · no logs · no cap
            </span>
          </motion.div>
          <h1 className="font-display text-[clamp(3.7rem,7vw,6.4rem)] font-extrabold leading-[0.88] tracking-[-0.065em] text-[#17131f]">
            <span className="block">Say it.</span>
                <span className="block">Share it.</span>
                <span className="relative mt-2 inline-block -rotate-1 rounded-[16px] border-[3px] border-[#171717] bg-[#8b5cf6] px-4 pb-2 pt-1 text-white shadow-[7px_7px_0_#171717]">
                  Then, poof.
                  <span className="absolute -right-5 -top-6 text-4xl text-[#ff82c8] sticker-text">✦</span>
              </span>
          </h1>
          <motion.p initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65, duration: 0.65 }} className="mt-7 max-w-lg text-[17px] font-medium leading-relaxed text-[#514a57] sm:text-lg">
            The private group room for unfiltered chats, unhinged memes, and zero digital leftovers. Make a room, drop the code, and wipe everything when you leave.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.78, duration: 0.65 }} className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => onOpenRoom("create")}
              className="group flex items-center justify-center gap-2 rounded-2xl border-2 border-[#17131f] bg-[#17131f] px-6 py-4 font-display text-base font-extrabold text-white shadow-[6px_6px_0_#8b5cf6] transition-all hover:translate-x-1 hover:translate-y-1 hover:shadow-[2px_2px_0_#8b5cf6]"
            >
              <Plus size={20} strokeWidth={3} />
              Start a secret room
              <ArrowRight size={18} strokeWidth={2.8} className="transition-transform group-hover:translate-x-1" />
            </button>
            <button
              type="button"
              onClick={() => onOpenRoom("join")}
              className="group flex items-center justify-center gap-2 rounded-2xl border-2 border-[#17131f] bg-white px-6 py-4 font-display text-base font-extrabold shadow-[6px_6px_0_#17131f] transition-all hover:translate-x-1 hover:translate-y-1 hover:bg-[#ffd84d] hover:shadow-[2px_2px_0_#17131f]"
            >
              Join with a code
              <ArrowUpRight size={18} strokeWidth={2.8} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-bold text-[#625b68]">
            <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-[#7b4dff]" />No account</span>
            <span className="flex items-center gap-1.5"><ImageIcon className="h-4 w-4 text-[#7b4dff]" />Media-friendly</span>
            <span className="flex items-center gap-1.5"><Sparkles className="h-4 w-4 text-[#7b4dff]" />Nothing archived</span>
          </motion.div>
        </motion.div>

        <motion.div style={{ y: phoneY, scale: phoneScale, rotate: phoneRotate }} className="relative mx-auto w-full max-w-sm origin-center lg:max-w-none lg:pl-6">
          {stickers.map((s) => (
            <motion.div
              key={s.e}
              initial={{ scale: 0, rotate: 0 }}
              animate={{ scale: 1, rotate: s.r }}
              transition={{ delay: 0.8 + s.d * 0.3, type: "spring", stiffness: 200, damping: 10 }}
              className={`absolute z-20 ${s.cls}`}
            >
              <div
                style={{ animationDelay: `${s.d}s` }}
                className={`animate-floaty grid ${s.bg} h-16 w-16 place-items-center rounded-2xl border-[3px] border-[#17131f] text-3xl shadow-[3px_3px_0_#17131f] sm:h-[4.5rem] sm:w-[4.5rem] sm:text-4xl`}
              >
                {s.e}
              </div>
            </motion.div>
          ))}
          <motion.div
            initial={{ opacity: 0, rotate: 8, y: 60 }}
            animate={{ opacity: 1, rotate: 2, y: 0 }}
            transition={{ type: "spring", stiffness: 90, damping: 14, delay: 0.3 }}
            whileHover={{ rotate: 0, scale: 1.02 }}
            className="relative z-10 mx-auto flex justify-center"
          >
            <ChatMock />
          </motion.div>
        </motion.div>
      </div>
      <a href="#how" className="absolute bottom-5 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#514a57] lg:flex"><ArrowDown className="h-4 w-4 animate-bounce" />Scroll for the disappearing act</a>
    </section>
  );
}
