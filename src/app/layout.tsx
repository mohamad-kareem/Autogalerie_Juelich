import type { Metadata, Viewport } from "next";
import { Archivo, GFS_Didot } from "next/font/google";
import { ChatWidget } from "@/components/ChatWidget";
import { CookieBanner } from "@/components/CookieBanner";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd, dealerJsonLd } from "@/lib/jsonld";
import { site } from "@/lib/site";
import "./globals.css";

// One family, two widths: normal for reading, expanded for headlines and prices.
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", display: "swap", axes: ["wdth"] });
// Logo only: free Didot revival (real Didot is not licensed for the web).
const didot = GFS_Didot({ subsets: ["latin"], weight: "400", variable: "--font-didot", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} – Gebrauchtwagen in Jülich`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "de_DE",
    siteName: site.name,
    url: "/",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#464B5E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${archivo.variable} ${didot.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <Header />
        <main id="inhalt" className="flex-1">
          {children}
        </main>
        <Footer />
        <CookieBanner />
        <ChatWidget />
        <JsonLd data={dealerJsonLd()} />
      </body>
    </html>
  );
}
