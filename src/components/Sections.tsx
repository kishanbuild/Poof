import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Code2,
  Copy,
  FileImage,
  Film,
  Image as ImageIcon,
  KeyRound,
  Link2,
  LockKeyhole,
  MessageCircle,
  MousePointer2,
  Play,
  Route,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Users,
  Wand2,
  Zap,
} from "lucide-react";
import { faqs, features, images, privacyFacts, steps, useCases } from "../data";
import type { RoomMode } from "../lib/roomTypes";
import { Logo, PoofMark, ScribbleArrow } from "./Brand";
import { cn } from "../utils/cn";

const iconMap = {
  key: KeyRound,
  media: FileImage,
  code: Code2,
  route: Route,
  users: Users,
  trash: Trash2,
};

const accentMap = {
  lime: "#dfff57",
  pink: "#ff78b7",
  blue: "#82d9ff",
  orange: "#ff8a54",
  purple: "#a98bff",
};

function Reveal({ children, className, delay = 0, rotate = 0 }: { children: ReactNode; className?: string; delay?: number; rotate?: number }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 70, rotate, scale: 0.97 }}
      whileInView={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, rotate: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.75, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function SectionTitle({ kicker, title, copy, light = false }: { kicker: string; title: ReactNode; copy?: string; light?: boolean }) {
  return (
    <div className="max-w-4xl">
      <Reveal><span className={cn("eyebrow", light ? "border-white/40 bg-white/10 text-white" : "border-[#17131f] bg-white")}><Sparkles className="h-3.5 w-3.5" />{kicker}</span></Reveal>
      <Reveal delay={0.08}><h2 className={cn("mt-6 font-display text-[clamp(3.1rem,7vw,6.4rem)] font-extrabold leading-[0.88] tracking-[-0.065em]", light ? "text-white" : "text-[#17131f]")}>{title}</h2></Reveal>
      {copy && <Reveal delay={0.15}><p className={cn("mt-6 max-w-2xl text-base font-medium leading-relaxed sm:text-lg", light ? "text-white/70" : "text-[#625b68]")}>{copy}</p></Reveal>}
    </div>
  );
}

export function Ticker() {
  const items = ["NO SIGN-UP", "NO CHAT ARCHIVE", "SEND THE MEME", "SHARE THE CODE", "LEAVE NO RECEIPTS"];
  return (
    <div className="overflow-hidden border-b-2 border-[#17131f] bg-[#17131f] py-3 text-[#dfff57]">
      <div className="ticker-track flex w-max items-center">
        {[0, 1].map((group) => (
          <div key={group} className="flex shrink-0 items-center" aria-hidden={group === 1}>
            {items.map((item) => <span key={`${group}-${item}`} className="flex items-center gap-7 pr-7 font-display text-lg uppercase tracking-[-0.02em] sm:text-2xl">{item}<PoofMark className="h-5 w-5 text-[#ff78b7]" /></span>)}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Features() {
  const layouts = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4", "lg:col-span-12"];
  const cardStyles = [
    { bg: "bg-[#ceff4a] text-[#17131f]", copy: "text-[#17131f]/70", num: "text-[#17131f]/45" },
    { bg: "bg-[#ffd84d] text-[#17131f]", copy: "text-[#17131f]/70", num: "text-[#17131f]/45" },
    { bg: "bg-[#ff82c8] text-[#17131f]", copy: "text-[#17131f]/70", num: "text-[#17131f]/45" },
    { bg: "bg-[#74dcff] text-[#17131f]", copy: "text-[#17131f]/70", num: "text-[#17131f]/45" },
    { bg: "bg-[#ff8a54] text-[#17131f]", copy: "text-[#17131f]/70", num: "text-[#17131f]/45" },
    { bg: "bg-[#8b5cf6] text-white", copy: "text-white/75", num: "text-white/50" },
  ];
  const reduceMotion = useReducedMotion();
  return (
    <section id="inside" className="relative border-b-2 border-[#17131f] bg-[#f6f2e9] px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
      <div className="mx-auto max-w-5xl">
        <SectionTitle kicker="Inside the room" title={<>Less app.<br /><span className="text-[#7b4dff]">More actual chat.</span></>} copy="No engagement traps, follower counts, or inbox archaeology. Just the handful of things a temporary room needs to feel immediate, expressive, and genuinely private." />
        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-12">
          {features.map((feature, index) => {
            const Icon = iconMap[feature.icon];
            const last = index === features.length - 1;
            const style = cardStyles[index];
            return (
              <div key={feature.title} className={cn("md:col-span-1", layouts[index])}>
                <motion.article
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: (index % 2) * 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className={cn("group relative flex h-full min-h-[300px] flex-col overflow-hidden rounded-[28px] border-2 border-[#17131f] p-6 shadow-[6px_6px_0_#17131f] transition duration-300 hover:-translate-y-1.5 hover:shadow-[8px_8px_0_#17131f] sm:p-7", style.bg, last && "md:col-span-2 lg:min-h-[260px] lg:flex-row lg:items-center lg:gap-10")}
                >
                  <div className={cn(last && "lg:flex-1")}>
                    <div className="flex items-start justify-between">
                      <span className={cn("grid h-12 w-12 place-items-center rounded-2xl border-2 border-[#17131f] shadow-[3px_3px_0_#17131f] transition-transform group-hover:-rotate-6", last ? "bg-[#ceff4a] text-[#17131f]" : "bg-white text-[#17131f]")}><Icon className="h-6 w-6" /></span>
                      <span className={cn("font-mono text-xs font-bold", style.num)}>/{feature.number}</span>
                    </div>
                    <h3 className="mt-6 font-display text-3xl font-extrabold leading-[0.94] tracking-[-0.04em] sm:text-4xl">{feature.title}</h3>
                    <p className={cn("mt-3 max-w-xl text-sm font-medium leading-relaxed sm:text-base", style.copy)}>{feature.copy}</p>
                  </div>
                  <div className={cn("mt-auto pt-7", last && "lg:mt-0 lg:w-[40%] lg:pt-0")}>
                    <span className={cn("inline-block rounded-full border-2 border-[#17131f] px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em]", last ? "bg-[#ceff4a] text-[#17131f]" : "bg-white text-[#17131f]")}>{feature.tag}</span>
                    {index === 0 && (
                      <motion.div
                        whileHover={reduceMotion ? undefined : { y: -3, rotate: -1 }}
                        className="mt-5 flex items-center gap-3 rounded-2xl border-2 border-[#17131f] bg-white p-2.5 text-[#17131f] shadow-[4px_4px_0_#17131f]"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#17131f] bg-[#ff82c8] font-display text-base font-extrabold">?</div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#625b68]">Joining as</p>
                          <p className="truncate font-display text-sm font-extrabold">mysterious_moth</p>
                        </div>
                        <span className="rounded-lg border-2 border-[#17131f] bg-[#ffd84d] px-2 py-1 text-[9px] font-extrabold">THAT’S IT ✓</span>
                      </motion.div>
                    )}
                    {index === 1 && (
                      <div className="mt-5 grid grid-cols-4 gap-2">
                        {[
                          { label: "PICS", TileIcon: ImageIcon, color: "bg-[#74dcff]" },
                          { label: "GIFS", TileIcon: Wand2, color: "bg-[#ff82c8]" },
                          { label: "VIDEOS", TileIcon: Film, color: "bg-[#8b5cf6] text-white" },
                          { label: "LINKS", TileIcon: Link2, color: "bg-white" },
                        ].map(({ label, TileIcon, color }, tileIdx) => (
                          <motion.div
                            key={label}
                            whileHover={reduceMotion ? undefined : { y: -4, rotate: tileIdx % 2 ? 4 : -4 }}
                            transition={{ type: "spring", stiffness: 320, damping: 16 }}
                            className={`${color} flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-[#17131f] shadow-[2px_2px_0_#17131f]`}
                          >
                            <TileIcon className="h-4 w-4" />
                            <span className="text-[8px] font-extrabold">{label}</span>
                          </motion.div>
                        ))}
                      </div>
                    )}
                    {index === 2 && (
                      <div className="mt-5 flex -rotate-2 items-center gap-3 rounded-2xl border-2 border-[#17131f] bg-white p-2.5 text-[#17131f] shadow-[4px_4px_0_#17131f] transition-transform group-hover:rotate-0">
                        <div className="min-w-0 flex-1 pl-1.5">
                          <p className="text-[8px] font-extrabold uppercase tracking-[0.18em] text-[#625b68]">Room ID</p>
                          <p className="font-mono text-lg font-black tracking-[0.14em]">K7M-P2Q</p>
                        </div>
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#17131f] bg-[#ceff4a] transition-transform group-hover:rotate-6">
                          <ArrowRight className="h-4 w-4" />
                        </span>
                      </div>
                    )}
                    {index === 3 && (
                      <div className="mt-5 inline-flex items-center gap-2 rounded-xl border-2 border-[#17131f] bg-white px-3 py-2 font-mono text-[10px] font-bold text-[#17131f] shadow-[3px_3px_0_#17131f]">
                        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#39a96b]" />
                        <span>BROWSER</span>
                        <motion.span
                          animate={reduceMotion ? undefined : { x: [0, 6, 0] }}
                          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                          className="text-[#8b5cf6]"
                        >
                          ↔
                        </motion.span>
                        <span>BROWSER</span>
                      </div>
                    )}
                    {index === 4 && (
                      <div className="mt-5 flex items-end gap-1.5 rounded-xl border-2 border-[#17131f] bg-white p-2.5 shadow-[3px_3px_0_#17131f]">
                        {Array.from({ length: 8 }, (_, item) => (
                          <motion.span
                            key={item}
                            animate={reduceMotion ? undefined : item < 5 ? { scaleY: [1, 1.25, 1] } : undefined}
                            transition={{ duration: 1.6, repeat: Infinity, delay: item * 0.15, ease: "easeInOut" }}
                            className={cn("h-6 w-3 origin-bottom rounded-sm border border-[#17131f]", item < 5 ? "bg-[#8b5cf6]" : "bg-[#ede7dc]")}
                          />
                        ))}
                      </div>
                    )}
                    {last && (
                      <div className="relative mt-4 h-[155px] overflow-hidden rounded-2xl border-2 border-dashed border-white/40 bg-[#17131f] p-4">
                        <motion.div
                          animate={reduceMotion ? undefined : { opacity: [1, 1, 0], y: [0, 0, -14], scale: [1, 1, 0.75], rotate: [0, 0, 5] }}
                          transition={{ duration: 4, repeat: Infinity, times: [0, 0.65, 1], ease: "easeInOut" }}
                          className="absolute bottom-11 left-3 rounded-2xl rounded-bl-md border-2 border-[#17131f] bg-white px-3.5 py-2 text-xs font-bold text-[#17131f] shadow-[3px_3px_0_#17131f]"
                        >
                          this stays between us 🤫
                        </motion.div>
                        <motion.div
                          animate={reduceMotion ? undefined : { opacity: [1, 1, 0], y: [0, 0, -20], scale: [1, 1, 0.7], rotate: [0, 0, -6] }}
                          transition={{ duration: 4, repeat: Infinity, times: [0, 0.65, 1], delay: 0.2, ease: "easeInOut" }}
                          className="absolute right-3 top-3 rounded-2xl rounded-br-md border-2 border-[#17131f] bg-[#ceff4a] px-3.5 py-2 text-xs font-bold text-[#17131f] shadow-[3px_3px_0_#17131f]"
                        >
                          exactly 😭
                        </motion.div>
                        <div className="absolute bottom-2.5 right-3 flex items-center gap-1.5 rounded-xl border-2 border-[#17131f] bg-[#ffd84d] px-3 py-1.5 text-[10px] font-extrabold text-[#17131f] shadow-[3px_3px_0_#17131f]">
                          <Trash2 className="h-3.5 w-3.5" /> ROOM EMPTY · DELETING
                        </div>
                      </div>
                    )}
                  </div>
                </motion.article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const mediaTabs = [
  { id: "photos", label: "Photos", icon: ImageIcon, note: "JPG · PNG · WEBP" },
  { id: "memes", label: "Memes + GIFs", icon: Wand2, note: "MEMES · ANIMATED GIF" },
  { id: "videos", label: "Videos", icon: Film, note: "MP4 · WEBM" },
] as const;

type MediaTab = (typeof mediaTabs)[number]["id"];

export function MediaShowcase({ onOpenRoom }: { onOpenRoom: (mode: RoomMode) => void }) {
  const [active, setActive] = useState<MediaTab>("memes");
  const reduceMotion = useReducedMotion();
  return (
    <section className="overflow-hidden border-b-2 border-[#17131f] bg-[#82d9ff] px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
      <div className="mx-auto max-w-5xl">
        <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
          <SectionTitle kicker="Media goes here" title={<>A picture says it.<br />A meme <span className="text-[#7b4dff]">really says it.</span></>} />
          <Reveal delay={0.2}><p className="max-w-sm border-l-2 border-[#17131f] pl-5 text-sm font-semibold leading-relaxed sm:text-base">Upload from your device or attach a direct media link. Add the caption. Send it straight to the room.</p></Reveal>
        </div>
        <div className="mt-12 grid gap-7 lg:grid-cols-12 lg:items-center">
          <Reveal className="lg:col-span-8" rotate={-1.5}>
            <div className="overflow-hidden rounded-[2rem] border-[3px] border-[#17131f] bg-[#f6f2e9] shadow-[10px_10px_0_#17131f] sm:rounded-[2.5rem]">
              <div className="flex flex-wrap gap-2 border-b-[3px] border-[#17131f] bg-white p-3 sm:p-4">
                {mediaTabs.map((tab) => {
                  const Icon = tab.icon;
                  return <button type="button" key={tab.id} onClick={() => setActive(tab.id)} className={cn("relative flex items-center gap-2 rounded-full border-2 px-3.5 py-2.5 text-xs font-extrabold transition sm:px-4", active === tab.id ? "border-[#17131f] bg-[#dfff57] shadow-[2px_2px_0_#17131f]" : "border-transparent hover:border-[#17131f]")}><Icon className="h-4 w-4" />{tab.label}</button>;
                })}
              </div>
              <div className="relative aspect-[16/11] min-h-[290px] overflow-hidden bg-[#17131f] sm:aspect-[16/9]">
                <AnimatePresence mode="wait">
                  {active === "photos" && <motion.div key="photos" initial={{ opacity: 0, scale: 1.08, x: 40 }} animate={{ opacity: 1, scale: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.45 }} className="absolute inset-0"><img src={images.overhead} alt="Friends sitting together, an example shared photo" className="h-full w-full object-cover" /><div className="absolute bottom-4 left-4 rounded-xl border-2 border-[#17131f] bg-white px-4 py-2 font-mono text-[10px] font-bold shadow-[3px_3px_0_#17131f]">4 FRIENDS.JPG · READY TO POOF</div></motion.div>}
                  {active === "memes" && <motion.div key="memes" initial={{ opacity: 0, scale: 0.92, rotate: 2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 1.06 }} transition={{ duration: 0.45 }} className="absolute inset-0"><img src={images.makeup} alt="Two friends reacting, used in an example meme" className="h-full w-full object-cover object-center" /><div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/25" /><motion.p animate={reduceMotion ? undefined : { rotate: [-1, 1, -1] }} transition={{ duration: 3, repeat: Infinity }} className="absolute inset-x-3 top-5 text-center font-display text-[clamp(2rem,5.5vw,5rem)] uppercase leading-[0.84] tracking-[-0.045em] text-white [-webkit-text-stroke:2px_#17131f]">When someone says<br /><span className="text-[#dfff57]">“I have lore”</span></motion.p><div className="absolute bottom-4 right-4 rotate-2 rounded-xl border-2 border-[#17131f] bg-[#ff78b7] px-4 py-2 font-display text-lg uppercase shadow-[3px_3px_0_#17131f]">Drop everything.</div></motion.div>}
                  {active === "videos" && <motion.div key="videos" initial={{ opacity: 0, clipPath: "inset(0 100% 0 0)" }} animate={{ opacity: 1, clipPath: "inset(0 0% 0 0)" }} exit={{ opacity: 0, clipPath: "inset(0 0 0 100%)" }} transition={{ duration: 0.5 }} className="absolute inset-0"><video src={images.discoVideo} poster={images.discoPoster} controls playsInline loop muted autoPlay={!reduceMotion} preload="none" className="h-full w-full object-cover" /><div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-full border-2 border-[#17131f] bg-[#dfff57] px-3 py-2 font-mono text-[10px] font-bold"><Play className="h-3.5 w-3.5" />NIGHT-OUT.MP4</div></motion.div>}
                </AnimatePresence>
              </div>
              <div className="flex items-center justify-between border-t-[3px] border-[#17131f] px-4 py-3 sm:px-6"><span className="font-mono text-[10px] font-bold tracking-[0.15em]">{mediaTabs.find((tab) => tab.id === active)?.note}</span><span className="flex items-center gap-1.5 text-[11px] font-extrabold"><Check className="h-4 w-4" />PREVIEW BEFORE SENDING</span></div>
            </div>
          </Reveal>
          <div className="lg:col-span-4">
            {[
              { icon: Upload, title: "From your camera roll", copy: "Choose an image, GIF, or video up to 2 MB in this demo. You see a preview before anything is sent.", bg: "bg-[#ceff4a]" },
              { icon: Link2, title: "From a direct link", copy: "Paste an http(s) media URL and tell POOF whether it is an image, GIF, or video. No mystery embeds.", bg: "bg-[#ffd84d]" },
              { icon: MessageCircle, title: "With the essential caption", copy: "Because the media is only half the story. Add context, send, and let the LOL reactions roll in.", bg: "bg-[#ff82c8]" },
            ].map((item, index) => <Reveal key={item.title} delay={index * 0.1} rotate={index % 2 ? 1 : -1}><div className={cn("mb-4 rounded-2xl border-2 border-[#17131f] p-5 shadow-[4px_4px_0_#17131f]", item.bg)}><item.icon className="h-6 w-6" /><h3 className="mt-3 font-display text-xl font-extrabold tracking-[-0.03em]">{item.title}</h3><p className="mt-2 text-sm font-medium leading-relaxed text-[#17131f]/75">{item.copy}</p></div></Reveal>)}
            <Reveal delay={0.3}><button type="button" onClick={() => onOpenRoom("create")} className="chunky-button mt-2 w-full justify-between bg-[#7b4dff] px-5 py-4 text-white shadow-[6px_6px_0_#17131f] hover:shadow-[2px_2px_0_#17131f]">Test a media drop<ArrowRight className="h-5 w-5" /></button></Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

export function UseCases() {
  return (
    <section className="border-b-2 border-[#17131f] bg-[#f6f2e9] px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
      <div className="mx-auto max-w-5xl">
        <SectionTitle kicker="Very specific use cases" title={<>For chats that should<br /><span className="text-[#ff5ca7]">stay in the chat.</span></>} copy="Not every conversation needs to become permanent internet content. Make a temporary space for the moments your circle actually cares about." />
        <div className="mt-16 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {useCases.map((item, index) => (
            <Reveal key={item.title} delay={index * 0.08} rotate={index % 2 ? 2 : -2}>
              <article className="group flex h-full flex-col rounded-[1.75rem] border-[3px] border-[#17131f] p-3 shadow-[5px_5px_0_#17131f] transition duration-300 hover:-translate-y-2 hover:rotate-0 hover:shadow-[9px_9px_0_#17131f]" style={{ backgroundColor: item.color, rotate: item.rotate }}>
                <div className="relative aspect-[4/4.3] overflow-hidden rounded-[1.2rem] border-2 border-[#17131f]"><img src={item.image} alt={item.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" /><span className="absolute left-3 top-3 rounded-full border-2 border-[#17131f] bg-white px-2.5 py-1.5 font-mono text-[9px] font-bold tracking-[0.08em]">{item.label}</span></div>
                <div className="flex flex-1 flex-col p-3 pb-2"><h3 className="mt-2 font-display text-2xl font-extrabold leading-[0.95] tracking-[-0.035em]">{item.title}</h3><p className="mt-3 text-sm font-medium leading-relaxed text-[#17131f]/75">{item.copy}</p><span className="mt-auto pt-5 font-mono text-[10px] font-bold text-[#17131f]">ROOM 0{index + 1} / TEMPORARY</span></div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Privacy() {
  return (
    <section id="privacy" className="relative overflow-hidden border-b-2 border-[#17131f] bg-[#17131f] px-5 py-24 text-white sm:px-8 sm:py-32 lg:px-12">
      <div className="pop-grid-dark absolute inset-0 opacity-20" />
      <div className="pointer-events-none absolute -right-32 top-20 h-[32rem] w-[32rem] rounded-full border-[5rem] border-[#7b4dff]/25" />
      <div className="relative mx-auto max-w-5xl">
        <SectionTitle light kicker="Privacy, without the vague vibes" title={<>Your business.<br /><span className="text-[#dfff57]">Not our business model.</span></>} copy="POOF is designed around not having your stuff in the first place. Here is what that means technically—and where the limits are." />
        <div className="mt-14 grid gap-5 md:grid-cols-2">
          {privacyFacts.map((fact, index) => (
            <Reveal key={fact.title} delay={(index % 2) * 0.1} rotate={index % 2 ? 1 : -1}>
              <article className="h-full rounded-[1.75rem] border border-white/25 bg-white/[0.055] p-6 backdrop-blur-sm transition hover:border-[#dfff57] sm:p-8">
                <div className="flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl border border-white/30 bg-[#7b4dff]"><ShieldCheck className="h-5 w-5 text-[#dfff57]" /></span><span className="font-mono text-xs text-white/40">0{index + 1}</span></div>
                <h3 className="mt-6 font-display text-2xl font-extrabold tracking-[-0.03em] text-[#dfff57] sm:text-3xl">{fact.title}</h3><p className="mt-3 text-sm font-medium leading-relaxed text-white/65 sm:text-base">{fact.copy}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-8" rotate={-0.5}>
          <div className="rounded-[2rem] border-[3px] border-[#dfff57] bg-[#dfff57] p-6 text-[#17131f] shadow-[8px_8px_0_#7b4dff] sm:p-9">
            <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:items-start">
              <div><p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]">The honest fine print</p><h3 className="mt-3 font-display text-4xl font-extrabold leading-[0.9] tracking-[-0.045em] sm:text-5xl">Private is not<br />invisible.</h3><LockKeyhole className="mt-6 h-10 w-10" /></div>
              <div className="grid gap-5 sm:grid-cols-3">
                <div><p className="font-display text-lg font-extrabold">Trust your room</p><p className="mt-2 text-sm font-medium leading-relaxed">Direct connections can reveal network information to peers. Only join people you trust, and guard the room code.</p></div>
                <div><p className="font-display text-lg font-extrabold">Screenshots exist</p><p className="mt-2 text-sm font-medium leading-relaxed">A wipe clears POOF’s live room, not screenshots, downloads, or copies another participant made. No app can undo those.</p></div>
                <div><p className="font-display text-lg font-extrabold">Signaling is separate</p><p className="mt-2 text-sm font-medium leading-relaxed">Public PeerJS infrastructure sees connection metadata, not chat contents. Some networks require an encrypted relay.</p></div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Steps({ onOpenRoom }: { onOpenRoom: (mode: RoomMode) => void }) {
  return (
    <section className="relative overflow-hidden border-b-2 border-[#17131f] bg-[#ff78b7] px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
      <PoofMark className="absolute -right-20 -top-20 h-80 w-80 rotate-12 text-[#ff9ac8]" />
      <div className="relative mx-auto max-w-5xl">
        <SectionTitle kicker="From zero to secret room" title={<>Three steps.<br />No tutorial <span className="text-white">needed.</span></>} />
        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          {steps.map((step, index) => {
            const stepBgs = ["bg-[#ceff4a]", "bg-[#ffd84d]", "bg-[#74dcff]"];
            return (
              <Reveal key={step.number} delay={index * 0.12} rotate={index === 1 ? 1.5 : -1.5}>
                <article className={cn("relative flex h-full min-h-[340px] flex-col rounded-[2rem] border-[3px] border-[#17131f] p-7 shadow-[6px_6px_0_#17131f]", stepBgs[index % stepBgs.length])}>
                  <div className="flex items-center justify-between"><span className="font-display text-6xl font-extrabold tracking-[-0.06em] text-[#17131f]">{step.number}</span>{index === 0 ? <MousePointer2 className="h-7 w-7" /> : index === 1 ? <Copy className="h-7 w-7" /> : <Zap className="h-7 w-7" />}</div>
                  <h3 className="mt-8 font-display text-3xl font-extrabold leading-[0.92] tracking-[-0.04em]">{step.title}</h3><p className="mt-4 text-sm font-medium leading-relaxed text-[#17131f]/75 sm:text-base">{step.copy}</p><span className="mt-auto pt-7 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#17131f]">{step.note}</span>
                </article>
              </Reveal>
            );
          })}
        </div>
        <Reveal delay={0.25} className="mt-10 flex justify-center"><button type="button" onClick={() => onOpenRoom("create")} className="chunky-button bg-[#17131f] px-7 py-4 text-base text-white shadow-[6px_6px_0_#ceff4a] hover:shadow-[2px_2px_0_#ceff4a]">Okay, make my room<ArrowRight className="h-5 w-5" /></button></Reveal>
      </div>
    </section>
  );
}

export function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="border-b-2 border-[#17131f] bg-[#f6f2e9] px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
      <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[0.75fr_1.25fr]">
        <div><SectionTitle kicker="The group chat questions" title={<>Before<br />you <span className="text-[#7b4dff]">poof.</span></>} copy="The useful answers, including the limits. Still curious? Open a room and test the flow yourself." /><ScribbleArrow className="ml-20 mt-10 hidden h-28 w-40 rotate-12 text-[#ff78b7] lg:block" /></div>
        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const expanded = open === index;
            const faqColors = ["bg-[#ffd84d]", "bg-[#74dcff]", "bg-[#ff82c8]", "bg-[#ceff4a]", "bg-[#ff8a54]", "bg-[#a98bff]", "bg-[#fff8e7]"];
            return (
              <Reveal key={faq.question} delay={index * 0.04}>
                <article className={cn("overflow-hidden rounded-2xl border-2 border-[#17131f] transition-colors", expanded ? "bg-[#8b5cf6] text-white shadow-[4px_4px_0_#17131f]" : faqColors[index % faqColors.length])}>
                  <button type="button" onClick={() => setOpen(expanded ? -1 : index)} className="flex w-full items-center justify-between gap-4 p-5 text-left sm:p-6" aria-expanded={expanded}><span className="flex items-center gap-4"><span className={cn("font-mono text-[10px] font-bold", expanded ? "text-[#ceff4a]" : "text-[#17131f]")}>0{index + 1}</span><span className="font-display text-lg font-extrabold leading-tight tracking-[-0.02em] sm:text-xl">{faq.question}</span></span><motion.span animate={{ rotate: expanded ? 180 : 0 }} className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full border-2", expanded ? "border-white text-white" : "border-[#17131f] bg-white text-[#17131f]")}><ChevronDown className="h-4 w-4" /></motion.span></button>
                  <AnimatePresence initial={false}>{expanded && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}><p className="px-5 pb-6 pl-[3.75rem] text-sm font-medium leading-relaxed text-white/85 sm:px-6 sm:pb-7 sm:pl-[4.25rem] sm:text-base">{faq.answer}</p></motion.div>}</AnimatePresence>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FinalCTA({ onOpenRoom }: { onOpenRoom: (mode: RoomMode) => void }) {
  const reduceMotion = useReducedMotion();
  return (
    <section className="relative flex min-h-[88svh] items-center overflow-hidden border-b-2 border-[#17131f] bg-[#7b4dff] px-5 py-24 text-center text-white sm:px-8">
      <div className="pop-grid-dark absolute inset-0 opacity-25" />
      <motion.div animate={reduceMotion ? undefined : { rotate: 360 }} transition={{ duration: 35, repeat: Infinity, ease: "linear" }} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"><PoofMark className="h-[65vmin] w-[65vmin] text-[#8f6bff]" /></motion.div>
      <div className="relative z-10 mx-auto max-w-5xl">
        <Reveal><span className="eyebrow border-white/40 bg-white/10 text-white"><Zap className="h-3.5 w-3.5" />Your next chat has an exit plan</span></Reveal>
        <Reveal delay={0.08}><h2 className="mt-7 font-display text-[clamp(3.4rem,10vw,9rem)] font-extrabold leading-[0.88] tracking-[-0.065em]">Say it.<br /><span className="text-[#dfff57]">Then poof.</span></h2></Reveal>
        <Reveal delay={0.16}><p className="mx-auto mt-8 max-w-xl text-base font-semibold leading-relaxed text-white/75 sm:text-lg">The lore can be legendary without living online forever. Open a room, invite your circle, and leave nothing behind.</p></Reveal>
        <Reveal delay={0.24}><div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><button type="button" onClick={() => onOpenRoom("create")} className="chunky-button justify-center border-white bg-[#dfff57] px-7 py-4 text-base text-[#17131f] shadow-[6px_6px_0_#17131f] hover:shadow-[2px_2px_0_#17131f]">Create a private room<ArrowRight className="h-5 w-5" /></button><button type="button" onClick={() => onOpenRoom("join")} className="chunky-button justify-center border-white bg-transparent px-7 py-4 text-base text-white shadow-[6px_6px_0_#ff78b7] hover:shadow-[2px_2px_0_#ff78b7]">I have a code</button></div></Reveal>
        <Reveal delay={0.3}><p className="mt-6 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white/55">No download · No account · No chat history</p></Reveal>
      </div>
    </section>
  );
}

export function Footer({ onOpenRoom }: { onOpenRoom: (mode: RoomMode) => void }) {
  return (
    <footer className="bg-[#17131f] px-5 pb-8 pt-14 text-white sm:px-8 lg:px-12">
      <div className="mx-auto max-w-5xl">
        <div className="grid gap-10 border-b border-white/15 pb-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Logo light />
            <p className="mt-5 max-w-sm text-sm font-medium leading-relaxed text-white/55">Private, temporary rooms for your people and their media. Built to forget on purpose.</p>
            <button type="button" onClick={() => onOpenRoom("create")} className="mt-6 flex items-center gap-2 text-sm font-extrabold text-[#dfff57] hover:underline">Make a room<ArrowUpRight className="h-4 w-4" /></button>
          </div>
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">Explore</p>
            <div className="mt-4 flex flex-col items-start gap-3 text-sm font-semibold">
              <a href="#how" className="hover:text-[#dfff57]">The disappearing act</a>
              <a href="#inside" className="hover:text-[#dfff57]">Inside the room</a>
              <a href="#privacy" className="hover:text-[#dfff57]">Privacy, plainly</a>
              <a href="#faq" className="hover:text-[#dfff57]">FAQ</a>
            </div>
          </div>
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">Built by Kishan Patel</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href="https://x.com/kishanbuild"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-white/25 bg-white/10 px-4 py-2.5 font-display text-sm font-extrabold text-white shadow-[4px_4px_0_#7b4dff] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:border-[#dfff57] hover:bg-[#dfff57] hover:text-[#17131f] hover:shadow-[2px_2px_0_#7b4dff]"
              >
                Follow on X<ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href="https://github.com/kishanbuild/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-white/25 bg-white/10 px-4 py-2.5 font-display text-sm font-extrabold text-white shadow-[4px_4px_0_#ff78b7] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:border-[#ff78b7] hover:bg-[#ff78b7] hover:text-[#17131f] hover:shadow-[2px_2px_0_#17131f]"
              >
                GitHub<ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3 pt-7 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-white/35 sm:flex-row sm:items-center sm:justify-between"><p>© {new Date().getFullYear()} POOF · Built by Kishan Patel</p><p>No message storage · Public signaling</p></div>
      </div>
    </footer>
  );
}
