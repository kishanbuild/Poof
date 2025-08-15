// vibeThemes-genz.ts
// Paste-replace your existing theme file with this.
// Exports: hexToRgba, wallpaper helpers, VibeTheme type, vibeThemes object.

export function hexToRgba(hex: string, alpha = 0.25): string {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  const bigint = parseInt(full, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/* ---------- wallpaper SVG generators (return CSS url(data:image/svg+xml;utf8,...) ) ---------- */

function makeDotsWallpaper(colorHex: string): string {
  const fill = encodeURIComponent(colorHex);
  const svg = `<?xml version='1.0' encoding='UTF-8'?>
  <svg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 110 110'>
    <rect width='110' height='110' fill='none'/>
    <g fill='${fill}' fill-opacity='0.12'>
      <circle cx='12' cy='12' r='1.7'/>
      <circle cx='65' cy='18' r='1.4'/>
      <circle cx='33' cy='42' r='1.6'/>
      <circle cx='85' cy='58' r='1.4'/>
      <circle cx='22' cy='74' r='1.5'/>
      <circle cx='72' cy='88' r='1.6'/>
      <circle cx='46' cy='20' r='1.5'/>
      <circle cx='98' cy='36' r='1.2'/>
      <circle cx='6' cy='50' r='1.3'/>
      <circle cx='50' cy='102' r='1.4'/>
    </g>
  </svg>`;
  return `url("data:image/svg+xml;utf8,${svg}")`;
}

function makeStarsWallpaper(colorHex: string): string {
  const fill = encodeURIComponent(colorHex);
  const svg = `<?xml version='1.0' encoding='UTF-8'?>
  <svg xmlns='http://www.w3.org/2000/svg' width='260' height='260' viewBox='0 0 130 130'>
    <rect width='130' height='130' fill='none'/>
    <g fill='${fill}' fill-opacity='0.12'>
      <circle cx='12' cy='18' r='1.4'/>
      <circle cx='34' cy='92' r='1.0'/>
      <circle cx='60' cy='50' r='1.6'/>
      <circle cx='104' cy='24' r='1.2'/>
      <circle cx='112' cy='110' r='1.0'/>
      <circle cx='78' cy='74' r='1.6'/>
      <circle cx='22' cy='118' r='1.0'/>
      <circle cx='90' cy='44' r='1.3'/>
      <circle cx='48' cy='86' r='1.1'/>
    </g>
  </svg>`;
  return `url("data:image/svg+xml;utf8,${svg}")`;
}

function makeNeonGridWallpaper(colorHex: string): string {
  // neon grid lines with low opacity
  const stroke = encodeURIComponent(colorHex);
  const svg = `<?xml version='1.0' encoding='UTF-8'?>
  <svg xmlns='http://www.w3.org/2000/svg' width='640' height='360' viewBox='0 0 64 36'>
    <rect width='64' height='36' fill='none'/>
    <g stroke='${stroke}' stroke-opacity='0.12' stroke-width='0.2'>
      ${Array.from({ length: 8 }).map((_, i) => `<line x1='${i * 8}' y1='0' x2='${i * 8}' y2='36'/>`).join('')}
      ${Array.from({ length: 5 }).map((_, i) => `<line x1='0' y1='${i * 9}' x2='64' y2='${i * 9}'/>`).join('')}
    </g>
  </svg>`;
  return `url("data:image/svg+xml;utf8,${svg}")`;
}

function makeEmojiCollageWallpaper(emoji = '😅'): string {
  // playful repeating emoji tiles (for Meme Room)
  const e = encodeURIComponent(emoji);
  const svg = `<?xml version='1.0' encoding='UTF-8'?>
  <svg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 80 80'>
    <rect width='80' height='80' fill='none' />
    <text x='8' y='18' font-size='14'>${e}</text>
    <text x='44' y='18' font-size='14'>${e}</text>
    <text x='8' y='44' font-size='14'>${e}</text>
    <text x='44' y='44' font-size='14'>${e}</text>
  </svg>`;
  return `url("data:image/svg+xml;utf8,${svg}")`;
}

function makeSplatterWallpaper(colorHex: string): string {
  const fill = encodeURIComponent(colorHex);
  const svg = `<?xml version='1.0' encoding='UTF-8'?><svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 120' width='600' height='360'>
    <rect width='200' height='120' fill='none' />
    <g fill='${fill}' fill-opacity='0.12'>
      <ellipse cx='30' cy='30' rx='6' ry='4'/>
      <ellipse cx='60' cy='18' rx='5' ry='3'/>
      <ellipse cx='120' cy='40' rx='7' ry='5'/>
      <ellipse cx='160' cy='28' rx='4' ry='3'/>
      <ellipse cx='40' cy='80' rx='8' ry='5'/>
      <ellipse cx='100' cy='90' rx='10' ry='6'/>
      <ellipse cx='170' cy='78' rx='6' ry='4'/>
    </g>
  </svg>`;
  return `url("data:image/svg+xml;utf8,${svg}")`;
}

function makeRuledPaperWallpaper(colorHex: string): string {
  const stroke = encodeURIComponent(colorHex);
  const svg = `<?xml version='1.0' encoding='UTF-8'?><svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 100 100'>
    <rect width='100' height='100' fill='none'/>
    <g stroke='${stroke}' stroke-opacity='0.06' stroke-width='0.6'>
      ${Array.from({ length: 9 }).map((_, i) => `<line x1='0' y1='${10 + i * 10}' x2='100' y2='${10 + i * 10}'/>`).join('')}
    </g>
  </svg>`;
  return `url("data:image/svg+xml;utf8,${svg}")`;
}

function makeLeafWallpaper(colorHex: string): string {
  const fill = encodeURIComponent(colorHex);
  const svg = `<?xml version='1.0' encoding='UTF-8'?><svg xmlns='http://www.w3.org/2000/svg' width='300' height='220' viewBox='0 0 150 110'>
    <rect width='150' height='110' fill='none' />
    <g fill='${fill}' fill-opacity='0.10'>
      <path d='M12 20c8 2 18 8 24 14 6 6 12 16 6 22-6 6-14 6-22 4-8-2-12-10-8-18 4-8 6-16 0-22z'/>
      <path d='M90 18c6 1 14 6 18 10 4 4 8 10 4 14-4 4-10 4-16 3-6-1-9-7-6-12 3-5 4-10 0-15z'/>
      <ellipse cx='130' cy='90' rx='6' ry='3'/>
    </g>
  </svg>`;
  return `url("data:image/svg+xml;utf8,${svg}")`;
}

function makeHeartsWallpaper(colorHex: string): string {
  const fill = encodeURIComponent(colorHex);
  const svg = `<?xml version='1.0' encoding='UTF-8'?><svg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 110 110'>
    <rect width='110' height='110' fill='none'/>
    <g fill='${fill}' fill-opacity='0.12'>
      <path d='M20 30c0-6 6-10 12-8 4 1 6 4 8 7 2-3 4-6 8-7 6-2 12 2 12 8 0 12-20 18-20 18S20 42 20 30z'/>
      <path d='M70 80c0-4 4-6 8-5 3 1 4 3 6 5 2-2 4-3 6-4 4-1 8 1 8 5 0 8-12 12-12 12s-16-4-16-12z'/>
    </g>
  </svg>`;
  return `url("data:image/svg+xml;utf8,${svg}")`;
}

function makeWaveWallpaper(colorHex: string): string {
  const fill = encodeURIComponent(colorHex);
  const svg = `<?xml version='1.0' encoding='UTF-8'?>
  <svg xmlns='http://www.w3.org/2000/svg' width='640' height='200' viewBox='0 0 64 20'>
    <defs><linearGradient id='g' x1='0' x2='1'><stop offset='0' stop-color='${colorHex}' stop-opacity='0.08'/><stop offset='1' stop-color='${colorHex}' stop-opacity='0.03'/></linearGradient></defs>
    <path fill='url(#g)' d='M0 9 C8 6 16 10 24 9 C32 8 40 12 48 9 C56 6 64 10 64 10 L64 20 L0 20 Z'/>
  </svg>`;
  return `url("data:image/svg+xml;utf8,${svg}")`;
}

/* ---------- VibeTheme type ---------- */

export type VibeTheme = {
  gradientClass: string;       // tailwind-like gradient string you can apply to container
  accent: string;              // primary accent hex
  headerTint: string;          // subtle overlay tint rgba
  wallpaper: string;           // CSS background-image value (data uri)
  animationClass?: string;     // optional small animation (e.g., 'animate-pulse-slow')
  backgroundAnimation?: string; // animation class specifically for background/wallpaper
};

/* ---------- Gen-Z tuned vibe themes (distinct visuals + optional micro-animations) ---------- */

export const vibeThemes: Record<string, VibeTheme> = {
  // General Chat — friendly and adaptive to light/dark mode
  '💬': {
    gradientClass: 'bg-gradient-to-b from-blue-50 via-white to-indigo-50 dark:from-blue-900/30 dark:via-slate-900/40 dark:to-indigo-900/30',
    accent: '#2563EB',
    headerTint: hexToRgba('#2563EB', 0.08),
    wallpaper: makeDotsWallpaper('#2563EB'),
    animationClass: 'animate-fade-in',
  },

  // Night Chill — adaptive to light/dark mode
  '🌌': {
    gradientClass: 'bg-gradient-to-b from-indigo-100 via-purple-100 to-slate-200 dark:from-slate-800 dark:via-indigo-700 dark:to-slate-800',
    accent: '#8B5CF6',
    headerTint: hexToRgba('#8B5CF6', 0.15),
    wallpaper: makeStarsWallpaper('#8B5CF6'),
    backgroundAnimation: 'animate-slow-twinkle',
  },

  // Neon Cyber / Gamer — enhanced for light mode compatibility
  '🎮': {
    gradientClass: 'bg-gradient-to-b from-purple-200 via-indigo-300 to-fuchsia-200 dark:from-black dark:via-purple-900 dark:to-fuchsia-900',
    accent: '#A855F7',
    headerTint: hexToRgba('#A855F7', 0.14),
    wallpaper: makeNeonGridWallpaper('#A855F7'),
    animationClass: 'animate-neon-pulse',
  },

  // Meme Room — bright and playful, adaptive
  '🐣': {
    gradientClass: 'bg-gradient-to-b from-yellow-100 via-orange-100 to-pink-100 dark:from-yellow-900/40 dark:via-orange-900/40 dark:to-pink-900/40',
    accent: '#F59E0B',
    headerTint: hexToRgba('#F59E0B', 0.12),
    wallpaper: makeEmojiCollageWallpaper('🤣'),
    animationClass: 'animate-bounce-sm',
  },

  // Cozy Aesthetic — warm and adaptive
  '🧋': {
    gradientClass: 'bg-gradient-to-b from-orange-50 via-amber-50 to-rose-50 dark:from-orange-900/30 dark:via-amber-900/30 dark:to-rose-900/30',
    accent: '#EA580C',
    headerTint: hexToRgba('#EA580C', 0.10),
    wallpaper: makeSplatterWallpaper('#EA580C'),
  },

  // Lo-Fi / Study Beats — better light mode support
  '🎧': {
    gradientClass: 'bg-gradient-to-b from-teal-100 via-emerald-100 to-cyan-100 dark:from-slate-900 dark:via-teal-900/80 dark:to-emerald-900/70',
    accent: '#14B8A6',
    headerTint: hexToRgba('#14B8A6', 0.08),
    wallpaper: makeWaveWallpaper('#14B8A6'),
    backgroundAnimation: 'animate-subtle-scroll',
  },

  // Focus Study — clean and professional, adaptive
  '📘': {
    gradientClass: 'bg-gradient-to-b from-gray-50 via-slate-50 to-blue-50 dark:from-gray-900/40 dark:via-slate-900/40 dark:to-blue-900/40',
    accent: '#0F766E',
    headerTint: hexToRgba('#0F766E', 0.06),
    wallpaper: makeRuledPaperWallpaper('#0F766E'),
  },

  // Creative Studio — vibrant with good adaptability
  '🎨': {
    gradientClass: 'bg-gradient-to-b from-pink-100 via-purple-100 to-indigo-100 dark:from-pink-900/40 dark:via-purple-900/40 dark:to-indigo-900/40',
    accent: '#EC4899',
    headerTint: hexToRgba('#EC4899', 0.12),
    wallpaper: makeSplatterWallpaper('#EC4899'),
    backgroundAnimation: 'animate-paint-shimmer',
  },

  // Nature Calm — earthy and adaptive
  '🌿': {
    gradientClass: 'bg-gradient-to-b from-green-100 via-emerald-100 to-teal-100 dark:from-green-900/40 dark:via-emerald-900/40 dark:to-teal-900/40',
    accent: '#059669',
    headerTint: hexToRgba('#059669', 0.10),
    wallpaper: makeLeafWallpaper('#059669'),
  },

  // Beach Sunset — warm with better light mode support
  '🏖️': {
    gradientClass: 'bg-gradient-to-b from-orange-200 via-amber-300 to-red-200 dark:from-orange-800/50 dark:via-amber-800/50 dark:to-red-800/50',
    accent: '#DC2626',
    headerTint: hexToRgba('#DC2626', 0.12),
    wallpaper: makeWaveWallpaper('#DC2626'),
    backgroundAnimation: 'animate-slow-sway',
  },

  // Minimal / Anonymous — clean with proper contrast
  '✨': {
    gradientClass: 'bg-gradient-to-b from-gray-100 via-slate-100 to-zinc-100 dark:from-gray-800/60 dark:via-slate-800/60 dark:to-zinc-800/60',
    accent: '#64748B',
    headerTint: hexToRgba('#64748B', 0.06),
    wallpaper: makeDotsWallpaper('#64748B'),
  },

  // Romantic — soft and adaptive
  '❤️': {
    gradientClass: 'bg-gradient-to-b from-rose-100 via-pink-100 to-red-100 dark:from-rose-900/40 dark:via-pink-900/40 dark:to-red-900/40',
    accent: '#DC2626',
    headerTint: hexToRgba('#DC2626', 0.10),
    wallpaper: makeHeartsWallpaper('#DC2626'),
    animationClass: 'animate-heart-pulse',
  },

  // Hot Topics — intense but readable in both modes
  '🔥': {
    gradientClass: 'bg-gradient-to-b from-red-300 via-orange-400 to-red-400 dark:from-red-900 dark:via-orange-900 dark:to-red-900',
    accent: '#F97316',
    headerTint: hexToRgba('#F97316', 0.16),
    wallpaper: makeDotsWallpaper('#F97316'),
    animationClass: 'animate-hot-pulse',
  },
};
