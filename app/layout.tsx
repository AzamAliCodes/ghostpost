import type { Metadata, Viewport } from "next";
import { Manrope, IBM_Plex_Mono } from "next/font/google";
import { Offline } from "@/components/Offline";
import "./globals.css";

// Self-hosted at build time by next/font. Both fonts: SIL Open Font License.
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

// Absolute URLs for social cards. Vercel sets VERCEL_PROJECT_PRODUCTION_URL on deploy.
const site =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(site),
  description: "Return to Shell: the Tidepool Forwarding Office, where every broken link grows its own shell.",
  openGraph: { siteName: "Return to Shell", title: "Return to Shell · this page moved", type: "website" },
};

export const viewport: Viewport = { themeColor: "#f5c3b2" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${plexMono.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to the way home</a>
        {children}
        <Offline />
      </body>
    </html>
  );
}
