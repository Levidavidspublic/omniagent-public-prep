import type { Metadata, Viewport } from "next";
import "@/components/noir/shared/tokens.css";
import "@/components/noir/shared/motion.css";
import { langDir } from "@/lib/noir/lang";
import { requestLang } from "@/lib/noir/request";

export const metadata: Metadata = {
  title: "OmniAgent · coming soon",
  description: "The Omni agent that doesn't ominously judge you. Coming soon: invite-only beta.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const FONTS =
  "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Frank+Ruhl+Libre:wght@400;500;700&family=IBM+Plex+Sans+Hebrew:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap";

// Runs before first paint. With scripting on, the reveal blocks start hidden and
// fade in (DESIGN.md §5). If the page script never reports back, the class
// returns after four seconds so nothing stays hidden. Written without quote
// characters because React escapes them inside a script element.
const WAKE = [
  "(function(d){",
  "d.className=d.className.replace(/(^|\\s)no-js(?=\\s|$)/,String());",
  "setTimeout(function(){",
  "if(!d.hasAttribute(`data-noir`)){d.className=(d.className+String.fromCharCode(32)+`no-js`).trim()}",
  "},4000)",
  "})(document.documentElement)",
].join("");

/** Root layout of the Noir screens: language and direction come from the request. */
export default async function NoirLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const lang = await requestLang();
  return (
    <html className="no-js" dir={langDir(lang)} lang={lang} suppressHydrationWarning={true}>
      <head>
        <link href="https://fonts.googleapis.com" rel="preconnect" />
        <link crossOrigin="anonymous" href="https://fonts.gstatic.com" rel="preconnect" />
        <link href={FONTS} rel="stylesheet" />
        <script>{WAKE}</script>
      </head>
      <body>{children}</body>
    </html>
  );
}
