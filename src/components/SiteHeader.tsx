import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Menu, Plus, X } from "lucide-react";
import type { RoomMode } from "../lib/roomTypes";
import { Logo } from "./Brand";
import { cn } from "../utils/cn";

export default function SiteHeader({ onOpenRoom }: { onOpenRoom: (mode: RoomMode) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: "#how", label: "How it poofs" },
    { href: "#inside", label: "Inside" },
    { href: "#privacy", label: "Privacy" },
    { href: "#faq", label: "FAQ" },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className={cn("mx-auto flex max-w-5xl items-center justify-between rounded-full border-[3px] border-[#17131f] px-4 py-2.5 shadow-[3px_3px_0_#17131f] transition-all duration-300 sm:px-6", scrolled || menuOpen ? "bg-white/95 backdrop-blur-xl" : "bg-white")}>
        <a href="#top" aria-label="POOF home" onClick={() => setMenuOpen(false)}><Logo /></a>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {links.map((link) => <a key={link.href} href={link.href} className="rounded-full px-4 py-2 text-sm font-bold text-[#17131f] transition hover:bg-[#ffd93d]">{link.label}</a>)}
        </nav>
        <div className="hidden items-center gap-2.5 sm:flex">
          <button type="button" onClick={() => onOpenRoom("join")} className="rounded-2xl border-2 border-[#17131f] bg-white px-4 py-2 font-display text-sm font-extrabold shadow-[4px_4px_0_#17131f] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-[#ffd84d] hover:shadow-[1px_1px_0_#17131f]">Join room</button>
          <button type="button" onClick={() => onOpenRoom("create")} className="group flex items-center gap-1.5 rounded-2xl border-2 border-[#17131f] bg-[#17131f] px-4 py-2 font-display text-sm font-extrabold text-white shadow-[4px_4px_0_#8b5cf6] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0_#8b5cf6]"><Plus size={16} strokeWidth={3} />Make a room<ArrowRight size={15} strokeWidth={2.8} className="transition-transform group-hover:translate-x-1" /></button>
        </div>
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#17131f] bg-[#f6f2e9] sm:hidden"
        >
          {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>
      <AnimatePresence>
        {menuOpen && (
          <motion.nav initial={{ opacity: 0, y: -16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12, scale: 0.98 }} className="mx-auto mt-2 max-w-5xl origin-top rounded-3xl border-[3px] border-[#17131f] bg-white p-3 shadow-[5px_5px_0_#17131f] sm:hidden" aria-label="Mobile navigation">
            {links.map((link, index) => <motion.a initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.04 }} key={link.href} href={link.href} onClick={() => setMenuOpen(false)} className="flex items-center justify-between rounded-2xl px-4 py-3.5 font-display text-xl font-extrabold hover:bg-[#f6f2e9]">{link.label}<span className="font-mono text-[10px]">0{index + 1}</span></motion.a>)}
            <div className="mt-2 grid grid-cols-2 gap-2 border-t-2 border-[#17131f] pt-3"><button type="button" onClick={() => { setMenuOpen(false); onOpenRoom("join"); }} className="rounded-2xl border-2 border-[#17131f] bg-white px-3 py-3 font-display text-xs font-extrabold shadow-[3px_3px_0_#17131f]">Join room</button><button type="button" onClick={() => { setMenuOpen(false); onOpenRoom("create"); }} className="rounded-2xl border-2 border-[#17131f] bg-[#17131f] px-3 py-3 font-display text-xs font-extrabold text-white shadow-[3px_3px_0_#8b5cf6]">Make a room</button></div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
