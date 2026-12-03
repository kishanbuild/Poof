import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemedToaster, ThemeProvider } from "@/components/ThemeProvider";
import { funnel } from "@/lib/font";

export const metadata: Metadata = {
  title: "VibeRoom",
  description: "Send Anonymous Messages to your Friends!🤩",
  metadataBase: new URL("https://viberoom-ai.vercel.app"),
  authors: [
    {
      name: "Kishan Patel",
      url: "https://github.com/thekishandev",
    },
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://viberoom-ai.vercel.app",
    title: "VibeRoom",
  },
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-32x32.png",
    apple: "/apple-touch-icon.png",
  },
};
export const viewport: Viewport = {
  themeColor: "#744FEE",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: true,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={funnel.className}>
        <ThemeProvider attribute="class" defaultTheme="light">
            {children}
            <ThemedToaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
