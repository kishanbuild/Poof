import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Check, LockKeyhole, Trash2 } from "lucide-react";
import { images } from "../data";
import { PoofMark } from "./Brand";

function SceneChat() {
  return (
    <div className="relative mx-auto w-full max-w-5xl overflow-hidden rounded-[2rem] border-[3px] border-[#17131f] bg-[#f6f2e9] shadow-[12px_12px_0_#17131f] sm:rounded-[2.5rem]">
      <div className="flex items-center justify-between border-b-[3px] border-[#17131f] bg-[#ceff4a] px-5 py-4 sm:px-7">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl border-2 border-[#17131f] bg-white"><LockKeyhole className="h-5 w-5" /></span><div><p className="font-display text-lg font-extrabold">The group chat</p><p className="text-[10px] font-bold text-[#17131f]/70">4 people · all the context</p></div></div>
        <span className="hidden items-center gap-2 rounded-full border-2 border-[#17131f] bg-[#ff8a8a] px-3 py-2 text-[10px] font-black uppercase sm:flex"><Trash2 className="h-3.5 w-3.5" />Leave + wipe</span>
      </div>
      <div className="grid sm:grid-cols-[1fr_0.62fr]">
        <div className="space-y-4 p-5 sm:p-7">
          <motion.div className="max-w-[80%] rounded-2xl rounded-bl-sm border-2 border-[#17131f] bg-[#74dcff] p-3.5 shadow-[3px_3px_0_#17131f]"><p className="text-[10px] font-black text-[#17131f]/70">JULES · 11:42 PM</p><p className="mt-1 text-sm font-semibold">okay, no more main character decisions tonight</p></motion.div>
          <motion.div className="ml-auto max-w-[82%] overflow-hidden rounded-2xl rounded-br-sm border-2 border-[#17131f] bg-[#ff78b7] p-2 shadow-[3px_3px_0_#17131f]"><img src={images.crew} alt="A shared group photo in the example room" className="h-36 w-full rounded-xl object-cover sm:h-44" /><p className="px-1.5 pb-1 pt-2 text-xs font-black">the evidence has entered the chat</p></motion.div>
          <motion.div className="max-w-[77%] rounded-2xl rounded-bl-sm border-2 border-[#17131f] bg-[#ceff4a] p-3.5 shadow-[3px_3px_0_#17131f]"><p className="text-[10px] font-black text-[#17131f]/70">MAYA · 11:44 PM</p><p className="mt-1 text-sm font-semibold">delete this from the group lore immediately</p><div className="mt-2 flex gap-1.5"><span className="rounded-full border border-[#17131f] bg-white px-2 py-1 font-mono text-[9px] font-bold">LOL 3</span><span className="rounded-full border border-[#17131f] bg-[#ffd84d] px-2 py-1 font-mono text-[9px] font-bold">WOW 1</span></div></motion.div>
        </div>
        <div className="hidden border-l-[3px] border-[#17131f] bg-[#ffd84d] p-7 sm:block">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em]">Current room status</p>
          <p className="mt-4 font-display text-5xl font-extrabold leading-[0.85] tracking-[-0.04em]">Too much context.</p>
          <div className="mt-8 space-y-3 text-xs font-bold"><p className="flex items-center gap-2"><Check className="h-4 w-4" />No account created</p><p className="flex items-center gap-2"><Check className="h-4 w-4" />No history saved</p><p className="flex items-center gap-2"><Check className="h-4 w-4" />One exit wipes all</p></div>
          <div className="mt-10 rounded-2xl border-2 border-dashed border-[#17131f]/45 bg-white/65 p-4 text-xs font-semibold leading-relaxed text-[#17131f]">Keep scrolling. Someone is about to leave.</div>
        </div>
      </div>
    </div>
  );
}

export default function VanishScene() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const stageY = useTransform(scrollYProgress, [0, 0.45, 0.62], [0, reduceMotion ? 0 : -45, reduceMotion ? 0 : -120]);
  const stageScale = useTransform(scrollYProgress, [0, 0.4, 0.62], [1, 1.04, 0.78]);
  const stageRotate = useTransform(scrollYProgress, [0.25, 0.62], [0, reduceMotion ? 0 : -5]);
  const stageOpacity = useTransform(scrollYProgress, [0.48, 0.62], [1, 0]);
  const wipeScale = useTransform(scrollYProgress, [0.42, 0.7], [0, reduceMotion ? 0 : 32]);
  const poofOpacity = useTransform(scrollYProgress, [0.61, 0.74], [0, 1]);
  const poofScale = useTransform(scrollYProgress, [0.61, 0.88], [0.35, reduceMotion ? 1 : 1.08]);
  const finalCopyY = useTransform(scrollYProgress, [0.72, 0.9], [70, 0]);
  const finalCopyOpacity = useTransform(scrollYProgress, [0.74, 0.86], [0, 1]);
  const introOpacity = useTransform(scrollYProgress, [0, 0.2, 0.35], [1, 1, 0]);
  const leavingOpacity = useTransform(scrollYProgress, [0.32, 0.43, 0.58], [0, 1, 0]);
  const progressScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  if (reduceMotion) {
    return (
      <section id="how" className="border-b-2 border-[#17131f] bg-[#7b4dff] px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <p className="eyebrow border-white/50 bg-white/10 text-white">The disappearing act</p>
          <h2 className="mt-6 max-w-4xl font-display text-5xl font-extrabold leading-[0.88] tracking-[-0.065em] text-white sm:text-7xl">The whole chat.<br /><span className="text-[#dfff57]">Then absolutely nothing.</span></h2>
          <div className="mt-12"><SceneChat /></div>
          <div className="mt-16 rounded-[2rem] border-[3px] border-[#17131f] bg-[#dfff57] p-10 text-center shadow-[10px_10px_0_#17131f]"><PoofMark className="mx-auto h-20 w-20 text-[#ff78b7]" /><p className="mt-5 font-display text-7xl font-extrabold tracking-[-0.06em] sm:text-9xl">Poof!</p><p className="mx-auto mt-4 max-w-xl font-semibold">The messages, attachments, reactions, and roster are gone for everyone. No archive. Nothing to scroll back to.</p></div>
        </div>
      </section>
    );
  }

  return (
    <section ref={sectionRef} id="how" className="relative h-[320vh] border-b-2 border-[#17131f] bg-[#7b4dff]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="pop-grid-dark absolute inset-0 opacity-25" />
        <div className="absolute left-0 right-0 top-0 z-40 flex items-center justify-between border-b border-white/25 px-5 py-4 text-white sm:px-8">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]">01 / The disappearing act</p>
          <div className="h-1.5 w-28 overflow-hidden rounded-full bg-white/25 sm:w-48"><motion.div style={{ scaleX: progressScale }} className="h-full w-full origin-left bg-[#dfff57]" /></div>
        </div>

        <motion.div style={{ opacity: introOpacity }} className="absolute left-0 right-0 top-[9%] z-20 px-5 text-center text-white">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#dfff57]">Live, unfiltered, very temporary</p>
          <h2 className="mt-3 font-display text-[clamp(2.5rem,5.6vw,5.8rem)] font-extrabold leading-[0.88] tracking-[-0.065em]">Your chat has everything.</h2>
        </motion.div>

        <motion.div style={{ opacity: leavingOpacity }} className="absolute left-1/2 top-[12%] z-40 w-max max-w-[90%] -translate-x-1/2 rounded-full border-[3px] border-[#17131f] bg-[#ff8a8a] px-5 py-3 text-center font-display text-xl uppercase tracking-tight shadow-[4px_4px_0_#17131f] sm:text-3xl">Someone hit leave + wipe</motion.div>

        <motion.div style={{ y: stageY, scale: stageScale, rotate: stageRotate, opacity: stageOpacity }} className="absolute inset-x-5 top-[25%] z-10 sm:inset-x-8 sm:top-[27%]">
          <SceneChat />
        </motion.div>

        <motion.div style={{ opacity: introOpacity }} className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap font-mono text-[10px] font-bold uppercase tracking-[0.15em] text-white"><ArrowDown className="h-4 w-4" />Scroll to leave the room</motion.div>

        <div className="pointer-events-none absolute inset-0 z-30 grid place-items-center overflow-hidden">
          <motion.div style={{ scale: wipeScale }} className="h-[12vmax] w-[12vmax] rounded-full bg-[#dfff57]" />
        </div>
        <motion.div style={{ opacity: poofOpacity }} className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center overflow-hidden bg-transparent px-4 text-center text-[#17131f]">
          <motion.div style={{ scale: poofScale }} className="flex flex-col items-center">
            <PoofMark className="h-16 w-16 text-[#ff78b7] drop-shadow-[3px_3px_0_#17131f] sm:h-24 sm:w-24" />
            <p className="mt-4 font-display text-[clamp(7rem,23vw,22rem)] font-extrabold leading-[0.72] tracking-[-0.085em]">Poof!</p>
          </motion.div>
          <motion.div style={{ y: finalCopyY, opacity: finalCopyOpacity }} className="mt-8 max-w-2xl sm:mt-12">
            <p className="font-display text-2xl font-extrabold leading-tight tracking-[-0.03em] sm:text-4xl">Nothing to scroll back to.</p>
            <p className="mx-auto mt-3 max-w-xl text-sm font-semibold leading-relaxed sm:text-base">Messages, memes, videos, reactions, and the room roster—wiped for everyone. No deleted folder. No recovery link. Just a clean exit.</p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
