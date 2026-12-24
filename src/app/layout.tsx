import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SITE, GLOBAL_JSONLD, jsonLd } from "@/lib/site";
import Header from "@/components/layout/Header";
import { italianDate } from "@/lib/dateIt";
import Footer from "@/components/layout/Footer";
import CookieBanner from "@/components/CookieBanner";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import ScrollToTop from "@/components/ScrollToTop";
import SalvaCampagna from "@/components/SalvaCampagna";
import { FEATURED_ARTICLE } from "@/data/fullArticles";

// Same editorial fonts, bundled locally: builds never fetch Google Fonts.
const robotoSerif = localFont({
  // Roboto Serif con l'asse larghezza fissato a 76: titoli lunghi in poche righe.
  src: [{ path: "./fonts/RobotoSerif76-latin-normal.woff2", weight: "400 800", style: "normal" }],
  display: "swap",
  adjustFontFallback: "Times New Roman",
  variable: "--font-serif",
});
const sourceSans = localFont({
  src: [
    { path: "./fonts/SourceSans3-latin-normal.woff2", weight: "200 900", style: "normal" },
    { path: "./fonts/SourceSans3-latin-italic.woff2", weight: "200 900", style: "italic" },
  ],
  display: "swap",
  variable: "--font-sans",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Corriere Edile — Imprese, appalti e codice dei contratti",
    template: "%s | Corriere Edile",
  },
  description: SITE.description,
  robots: { index: true, follow: true, "max-image-preview": "large" },
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": `${SITE.url}/feed.xml` },
    languages: { it: "/", "x-default": "/" },
  },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: "it_IT",
    title: "Corriere Edile — Imprese, appalti e codice dei contratti",
    description: SITE.description,
    url: SITE.url,
    images: [{ url: "/images/og-default.jpg", width: 1200, height: 630, alt: "Corriere Edile — imprese e appalti" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Corriere Edile — Imprese, appalti e codice dei contratti",
    description: SITE.description,
    images: ["/images/og-default.jpg"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/manifest.webmanifest",
  other: { "theme-color": "#16345C" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${robotoSerif.variable} ${sourceSans.variable}`}>
      <body className="flex min-h-screen flex-col bg-white font-sans text-foreground antialiased">
        {/* JSON-LD globale: Organization + WebSite su tutte le pagine */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(GLOBAL_JSONLD) }} />
        {/* Skip link per accessibilità da tastiera */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-ocra focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-navy-900"
        >
          Salta al contenuto principale
        </a>
        <ScrollToTop />
        {/* Parametri di campagna (UTM, gclid, fbclid) salvati per i form */}
        <SalvaCampagna />
        {/* Solo titolo e indirizzo: i dati completi degli articoli restano sul server */}
        <Header
          buildDate={italianDate()}
          latest={{ slug: FEATURED_ARTICLE.slug, title: FEATURED_ARTICLE.title }}
        />
        <main id="main-content" className="flex-1">{children}</main>
        <Footer />
        {/* Banner consenso cookie GDPR — globale, persistito in localStorage */}
        <CookieBanner />
        <SiteAnalytics />
      </body>
    </html>
  );
}
