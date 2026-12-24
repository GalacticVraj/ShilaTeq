import type { Metadata, Viewport } from "next";
import { Archivo, Geist, Geist_Mono } from "next/font/google";
import { site } from "@/config/site";
import { OG_IMAGE } from "./og";
import "./cross.css";

/**
 * Root layout of the live site's pages (home, StoneX ERP, StoneVision, Showroom): its own route
 * group and root layout, so it never shares CSS or fonts with the KERF or legacy routes. Indexed,
 * with a share card (public/og-card.png); /proto stays out of search on its own.
 */

// Display voice: Archivo's width axis, set expanded in CSS. next/font can only
// serve the full variable file (~88 KB latin) when an axis is requested; a
// production build would pin one expanded instance (~14 KB) with next/font/local.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

// Text voice: Geist, the typeface of the ShilaTeq wordmark and print collateral.
const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

// Codes, sizes, zones.
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
  preload: false,
});

export const viewport: Viewport = {
  themeColor: "#111715",
};

const DESCRIPTION =
  "StoneX ERP and StoneVision for stone, marble and tile businesses: every block, slab, order, payment and worker in one place, and your slabs shown on a buyer's floor before they visit.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: "ShilaTeq — ERP and StoneVision for stone and tile businesses",
  description: DESCRIPTION,
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: "ShilaTeq",
    url: "/",
    locale: "en_IN",
    title: "ShilaTeq — ERP and StoneVision for stone and tile businesses",
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
};

export default function CrossLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      // The inline script strips `no-js` before hydration (progressive enhancement).
      suppressHydrationWarning
      className={`${archivo.variable} ${geist.variable} ${geistMono.variable} no-js`}
    >
      <body>
        <script
          dangerouslySetInnerHTML={{
            // Comparison only: ?hero=daylight | sandstone picks a light hero variant.
            __html:
              "var d=document.documentElement;d.classList.remove('no-js');" +
              "var h=new URLSearchParams(location.search).get('hero');if(h)d.dataset.hero=h;" +
              // Page transitions (cross.css): the two edges of the red cut, only while one runs.
              "addEventListener('pagereveal',function(e){var t=e.viewTransition;if(!t)return;" +
              "var c=['a','b'].map(function(s){var l=document.createElement('div');" +
              "l.className='x-vtcut x-vtcut--'+s;l.setAttribute('aria-hidden','true');document.body.append(l);return l});" +
              "t.finished.finally(function(){c.forEach(function(l){l.remove()})})})",
          }}
        />
        {/* The next page is fetched as the visitor reaches for its link, so it opens at once. */}
        <script
          type="speculationrules"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              prefetch: [{ where: { href_matches: "/*" }, eagerness: "moderate" }],
            }),
          }}
        />
        <a href="#main" className="x-skip">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
