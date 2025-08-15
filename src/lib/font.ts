import { Inter, Space_Mono } from "next/font/google";

export const funnel = Inter({
  subsets: ["latin"],
  display: "swap",
  fallback: ["Arial", "system-ui", "sans-serif"],
});

export const mono = Space_Mono({
  subsets: ["latin"],
  display: "swap",
  fallback: ["monospace"],
  weight: ["400", "700"],
});
