import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Χώρος μελέτης",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="el" className="overflow-x-hidden scroll-smooth">
      <body className="m-0 overflow-x-hidden bg-[linear-gradient(180deg,#faf6f0_0%,#f6f0e8_100%)] font-sans leading-normal text-[#2f261f] antialiased [-webkit-text-size-adjust:100%]">
        {children}
      </body>
    </html>
  );
}
