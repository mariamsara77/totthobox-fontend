import type { Metadata, Viewport } from "next";
import Script from "next/script";
import localFont from "next/font/local";
import { Noto_Sans_Bengali } from "next/font/google";
import "./globals.css";
import { AppProviders } from "./providers";
import { APPEARANCE_INIT_SCRIPT } from "@/lib/appearance";
import TagManager from "@/components/partials/TagManager";
import RouteTracker from "@/components/analytics/RouteTracker";
import TrackingRouteTracker from "@/components/tracking/RouteTracker";
import InstallPWA from "@/components/InstallPWA";
import NetworkStatus from "@/components/NetworkStatus";
import PWAUpdateToast from "@/components/pwa/PWAUpdateToast";
import SiteStructuredData from "@/components/seo/SiteStructuredData";
import MobileBottomNav from "@/components/navigation/MobileBottomNav";

const geistSans = localFont({
  src: "./fonts/geist-sans-var.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "swap",
  preload: false,
});

const geistMono = localFont({
  src: "./fonts/geist-mono-var.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
  preload: false,
});

const hindSiliguri = localFont({
  src: [
    {
      path: "./fonts/hind-siliguri-bengali-400.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/hind-siliguri-bengali-500.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/hind-siliguri-bengali-600.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/hind-siliguri-bengali-700.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-hind-siliguri",
  display: "swap",
});

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-bengali",
  display: "swap",
});

const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();
const ADSENSE_ENABLED =
  process.env.ADSENSE_ENABLED === "true" &&
  process.env.ADSENSE_CMP_READY === "true" &&
  /^ca-pub-\d{16}$/.test(ADSENSE_CLIENT ?? "");

export const metadata: Metadata = {
  metadataBase: new URL("https://totthobox.com"),
  title: {
    default: "Totthobox - প্রয়োজনীয় সকল তথ্য ও সেবা এক জায়গায়",
    template: "%s | Totthobox",
  },
  description:
    "Totthobox হলো একটি আধুনিক ডিজিটাল ইনফরমেশন ও ইউটিলিটি সার্ভিস প্ল্যাটফর্ম। প্রয়োজনীয় সকল তথ্য ও সেবা সহজে পেতে ভিজিট করুন।",
  alternates: {
    canonical: "https://totthobox.com",
    languages: {
      "bn-BD": "https://totthobox.com",
      "bn": "https://totthobox.com",
      "x-default": "https://totthobox.com",
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: {
      default: "তথ্যবক্স — Totthobox",
      template: "%s | Totthobox",
    },
    description: "প্রয়োজনীয় তথ্য ও ডিজিটাল সেবা এক জায়গায়",
    url: "https://totthobox.com",
    siteName: "Totthobox",
    locale: "bn_BD",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "তথ্যবক্স — Totthobox",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "তথ্যবক্স — Totthobox",
    description: "প্রয়োজনীয় তথ্য ও ডিজিটাল সেবা এক জায়গায়",
    images: ["/og-image.png"],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Totthobox",
  },
  formatDetection: { telephone: false },
  ...(ADSENSE_ENABLED && ADSENSE_CLIENT
    ? { other: { "google-adsense-account": ADSENSE_CLIENT } }
    : {}),
  verification: {
    google: "1-VsthqfGvXga4zKLbfjBjP6L0UFc-xBQ_aOzn1g9Ps",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const ENV_GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim();
const GTM_ID =
  ENV_GTM_ID && /^GTM-[A-Z0-9]+$/i.test(ENV_GTM_ID)
    ? ENV_GTM_ID
    : "GTM-5RFHKJJJ";

if (process.env.NODE_ENV !== "production" && !ENV_GTM_ID) {
  // eslint-disable-next-line no-console
  console.warn(
    "[Totthobox Analytics Warning] NEXT_PUBLIC_GTM_ID is not defined in environment variables. Falling back to 'GTM-5RFHKJJJ'. To configure your own container, set NEXT_PUBLIC_GTM_ID in your hosting dashboard and .env.local.",
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      suppressHydrationWarning
      className={
        geistSans.variable +
        " " +
        geistMono.variable +
        " " +
        hindSiliguri.variable +
        " " +
        notoSansBengali.variable
      }
    >
      <head>
        <script
          id="appearance-init"
          dangerouslySetInnerHTML={{ __html: APPEARANCE_INIT_SCRIPT }}
        />
        <meta name="author" content="Totthobox Team" />
        <meta property="fb:app_id" content="1108131871544005" />
        <meta
          name="vapid-public-key"
          content={
            process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ||
            "BBXFXNIJfoxxN-BC24pweOIBTZIHEmR9_XbbRyuqGyncTQnzKmhm65R4HGaZPYrdoLfkimilv3U4he7CK0_paBU"
          }
        />
        {/* Consent Mode v2 Default (Executes BEFORE GTM container loads) */}
        <script
          id="gtm-consent-default"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;

              // 1. Region-specific default: Denied for EEA, UK (GB) and Switzerland (CH)
              gtag('consent', 'default', {
                'ad_storage': 'denied',
                'analytics_storage': 'denied',
                'ad_user_data': 'denied',
                'ad_personalization': 'denied',
                'functionality_storage': 'granted',
                'security_storage': 'granted',
                'region': [
                  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR',
                  'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL',
                  'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO',
                  'GB', 'CH'
                ]
              });

              // 2. Global default: Granted for all other visitors
              gtag('consent', 'default', {
                'ad_storage': 'granted',
                'analytics_storage': 'granted',
                'ad_user_data': 'granted',
                'ad_personalization': 'granted',
                'functionality_storage': 'granted',
                'security_storage': 'granted'
              });

              gtag('set', 'ads_data_redaction', true);

              // 3. Saved visitor choice overrides defaults on load, before GTM fires
              try {
                var raw = localStorage.getItem('cookie_consent');
                if (raw) {
                  var c = JSON.parse(raw);
                  gtag('consent', 'update', {
                    'analytics_storage': c.analytics === true ? 'granted' : 'denied',
                    'ad_storage': c.marketing === true ? 'granted' : 'denied',
                    'ad_user_data': c.marketing === true ? 'granted' : 'denied',
                    'ad_personalization': c.marketing === true ? 'granted' : 'denied'
                  });
                }
              } catch(e) {}
            `,
          }}
        />
        {/* ONE GTM Container loaded once in root layout via official bootstrap snippet */}
        <Script
          id="google-tag-manager"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(GTM_ID)});`,
          }}
        />
        {ADSENSE_ENABLED && ADSENSE_CLIENT && (
          <Script
            id="google-adsense"
            strategy="afterInteractive"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
            crossOrigin="anonymous"
          />
        )}
      </head>
      <body
        suppressHydrationWarning
        className="antialiased"
      >
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <RouteTracker />
        <SiteStructuredData />
        <TagManager />
        <NetworkStatus />
        <AppProviders>
          {children}
          <MobileBottomNav />
        </AppProviders>
        <TrackingRouteTracker />
        <InstallPWA />
        <PWAUpdateToast />
      </body>
    </html>
  );
}
