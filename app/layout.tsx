import type { Metadata } from "next";
import { Oswald, Source_Serif_4 } from "next/font/google";
import Script from "next/script";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { ScrollProvider } from "@/components/ScrollProvider";
import { SpaceBackground } from "@/components/SpaceBackground";
import { Intro } from "@/components/intro/Intro";
import { site } from "@/content/site";
import { introInitScript } from "@/lib/intro";
import { scrollInitScript } from "@/lib/scroll";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin", "latin-ext"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

/* Child pages set `title` and `alternates.canonical` themselves; the title
   template adds the brand and openGraph/twitter images come from
   opengraph-image.tsx unless a page overrides them. */
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.author, url: site.url }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.title,
    description: site.description,
    url: "/",
    locale: "en_PH",
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-theme is set by the inline script before hydration, so React
    // would otherwise warn about the attribute mismatch.
    <html
      lang="en"
      className={`${oswald.variable} ${sourceSerif.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* First, so the intro script below sees the reset scroll position and URL. */}
        <script dangerouslySetInnerHTML={{ __html: scrollInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: introInitScript }} />
      </head>
      {/* Browser extensions (ColorZilla's cz-shortcut-listen, Grammarly, etc.)
          stamp attributes on <body> before React hydrates. */}
      <body id="top" suppressHydrationWarning>
        {/* Google Tag Manager: once, here, so every page gets it. Production only,
            so local and preview traffic stay out of the stats. */}
        {process.env.NODE_ENV === "production" && (
          <>
            <Script id="gtm" strategy="afterInteractive">
              {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${site.gtmId}');`}
            </Script>
            <noscript>
              <iframe
                src={`https://www.googletagmanager.com/ns.html?id=${site.gtmId}`}
                height="0"
                width="0"
                style={{ display: "none", visibility: "hidden" }}
              />
            </noscript>
          </>
        )}
        <ScrollProvider />
        <Intro />
        <SpaceBackground />
        <Nav />
        <main className="pt-[var(--nav-h)]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
