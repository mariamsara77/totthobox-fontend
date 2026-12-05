"use client";

import Link from "next/link";
import CookieSettings from "./CookieSettings";
import { FaFacebook, FaTelegramPlane } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { SiGmail } from "react-icons/si";
import { trackOutboundClick, trackContactClick } from "@/lib/analytics";

export default function Footer() {
  return (
    <footer className="pwa-safe-bottom mt-12 border-t border-[var(--surface-border)] bg-zinc-400/10 py-6 pb-20 md:py-6">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-4 sm:px-6">
        <nav
          className="flex flex-wrap items-center justify-center gap-1 sm:gap-2"
          aria-label="ফুটার লিংক"
        >
          <Link
            href="/services"
            className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm text-zinc-600 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            সকল সেবা
          </Link>
          <Link
            href="/community"
            className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-soft)]"
          >
            কমিউনিটি হাব
          </Link>
          <Link
            href="/about-us"
            className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm text-zinc-600 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            আমাদের সম্পর্কে
          </Link>
          <Link
            href="/authors"
            className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm text-zinc-600 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            সম্পাদকীয় দল
          </Link>
          <Link
            href="/editorial-policy"
            className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm text-zinc-600 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            সম্পাদকীয় নীতিমালা
          </Link>
          <Link
            href="/corrections-policy"
            className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm text-zinc-600 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            সংশোধন নীতিমালা
          </Link>
          <Link
            href="/privacy-policy"
            className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm text-zinc-600 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            গোপনীয়তা নীতি
          </Link>
          <Link
            href="/terms-of-service"
            className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm text-zinc-600 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            ব্যবহারের শর্তাবলী
          </Link>
          <Link
            href="/disclaimer"
            className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm text-zinc-600 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            দায়মুক্তি (Disclaimer)
          </Link>
          <Link
            href="/cookie-policy"
            className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm text-zinc-600 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            কুকি নীতি
          </Link>
          <Link
            href="/copyright-policy"
            className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm text-zinc-600 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            কপিরাইট ও DMCA
          </Link>
          <Link
            href="/contact-us"
            onClick={() => trackContactClick("footer_link", "/contact-us")}
            className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm text-zinc-600 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            যোগাযোগ
          </Link>
          <Link
            href="/sitemap.xml"
            className="flex min-h-11 items-center rounded-lg px-3 py-2 text-sm text-zinc-600 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            সাইটম্যাপ
          </Link>
          <div className="flex min-h-11 items-center">
            <CookieSettings />
          </div>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="https://facebook.com/totthobox"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackOutboundClick(
                "https://facebook.com/totthobox",
                "social_facebook",
              )
            }
            className="flex min-h-11 min-w-11 items-center justify-center rounded-lg p-2.5 text-zinc-500 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            aria-label="Facebook"
          >
            <FaFacebook aria-hidden="true" className="size-4.5" />
          </a>
          <a
            href="https://x.com/totthobox"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackOutboundClick("https://x.com/totthobox", "social_x")
            }
            className="flex min-h-11 min-w-11 items-center justify-center rounded-lg p-2.5 text-zinc-500 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            aria-label="X"
          >
            <FaXTwitter aria-hidden="true" className="size-4.5" />
          </a>
          <a
            href="https://t.me/totthobox"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackOutboundClick("https://t.me/totthobox", "social_telegram")
            }
            className="flex min-h-11 min-w-11 items-center justify-center rounded-lg p-2.5 text-zinc-500 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            aria-label="Telegram"
          >
            <FaTelegramPlane aria-hidden="true" className="size-4.5" />
          </a>
          <a
            href="mailto:admin@totthobox.com"
            onClick={() => trackContactClick("email", "admin@totthobox.com")}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-lg p-2.5 text-zinc-500 transition-colors hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            aria-label="Email"
          >
            <SiGmail aria-hidden="true" className="size-4.5" />
          </a>
        </div>

        <div className="space-y-1 text-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            &copy; {new Date().getFullYear()} Totthobox. সর্বস্বত্ব সংরক্ষিত।
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            নির্ভরযোগ্য তথ্য ও সহজ ডিজিটাল সেবার মাধ্যম।
          </p>
        </div>
      </div>
    </footer>
  );
}
