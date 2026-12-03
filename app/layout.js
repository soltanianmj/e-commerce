// app/layout.js
import "./globals.css";
import { AuthProvider } from "./context/AuthContext";
import localFont from "next/font/local";
import { ThemeProvider } from "./context/ThemeContext";
import { Analytics } from "@vercel/analytics/next";

import ScrollToTop from "./components/ScrollToTop/ScrollToTop";
import NavigationBar from "./components/NavigationBar/NavigationBar";
import Footer from "./components/Footer/Footer";
import ScrollToTopButton from "./components/ScrollToTopButton/ScrollToTopButton";

// Import Ubuntu from Google Fonts
import { Ubuntu } from "next/font/google";

const ubuntu = Ubuntu({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-ubuntu",
});

const yekan_bakh = localFont({
  src: [
    {
      path: "./assets/font/yekan-bakh-bold.woff",
      weight: "700",
      style: "normal",
    },
    {
      path: "./assets/font/yekan-bakh-regular.woff",
      weight: "400",
      style: "normal",
    },
  ],
  variable: "--font-yekan",
  display: "swap",
});

// Site metadata
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://avelisse.ir";
const siteName =
  " مرجع تخصصی عطر، آرایشی و بهداشتی با تضمین اصالت کالا AVELISSE | آولیس";
const siteDescription =
  "خرید آنلاین انواع محصولات آرایشی، بهداشتی، مراقبت از مو و عطر با بهترین قیمت و کیفیت. ارسال سریع و تضمین اصالت کالا از فروشگاه اینترنتی آولیس.";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: siteName,
  description: siteDescription,
  keywords:
    "فروشگاه آرایشی, محصولات بهداشتی, خرید آنلاین, لوازم آرایشی, مراقبت از پوست, عطر و ادکلن, آولیس",
  authors: [{ name: "آولیس" }],
  creator: "آولیس",
  publisher: "آولیس",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    title: siteName,
    description: siteDescription,
    url: siteUrl,
    siteName: siteName,
    images: [
      {
        url: `${siteUrl}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: siteName,
        type: "image/jpeg",
      },
    ],
    locale: "fa_IR",
    type: "website",
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png" }],
  },
  manifest: "/site.webmanifest",
};

export const viewport = {
  themeColor: "#8b1e2d",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

// Organization structured data
const organizationData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: siteName,
  url: siteUrl,
  logo: `${siteUrl}/logo.png`,
  description: siteDescription,
  address: {
    "@type": "PostalAddress",
    addressCountry: "IR",
  },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    availableLanguage: ["Persian"],
  },
  sameAs: ["https://instagram.com/avelisse", "https://telegram.me/avelisse"],
};

// Website structured data
const websiteData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteName,
  url: siteUrl,
  description: siteDescription,
  potentialAction: {
    "@type": "SearchAction",
    target: `${siteUrl}/search?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="fa" className={`${yekan_bakh.variable} ${ubuntu.variable}`}>
      <head>
        {/* Structured Data - Organization */}
        <meta name="enamad" content="۱۷۷۰۱۱۳۴" />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationData) }}
        />

        {/* Structured Data - WebSite */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteData) }}
        />
      </head>
      <body>
        <ScrollToTop />
        <ThemeProvider>
          <AuthProvider>
            <NavigationBar />
            {children}
            <Footer />
            <ScrollToTopButton />
          </AuthProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
