"use client";

import { useEffect } from "react";

interface DeferredGtmProps {
  gtmId: string;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    __totthoboxGtmLoaded?: boolean;
  }
}

export default function DeferredGtm({ gtmId }: DeferredGtmProps) {
  useEffect(() => {
    if (!gtmId || window.__totthoboxGtmLoaded) return;

    let loaded = false;
    let timerId: ReturnType<typeof setTimeout> | undefined;
    let idleId: number | undefined;

    const load = () => {
      if (loaded || window.__totthoboxGtmLoaded) return;
      loaded = true;
      window.__totthoboxGtmLoaded = true;

      cleanup();

      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        "gtm.start": new Date().getTime(),
        event: "gtm.js",
      });

      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
      document.head.appendChild(script);
    };

    const events: Array<keyof WindowEventMap> = [
      "pointerdown",
      "keydown",
      "scroll",
      "touchstart",
    ];

    const cleanup = () => {
      for (const ev of events) {
        window.removeEventListener(ev, load);
      }
      if (timerId !== undefined) clearTimeout(timerId);
      if (
        idleId !== undefined &&
        typeof window.cancelIdleCallback === "function"
      ) {
        window.cancelIdleCallback(idleId);
      }
    };

    for (const ev of events) {
      window.addEventListener(ev, load, { passive: true, once: true });
    }

    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(load, { timeout: 3500 });
    } else {
      timerId = setTimeout(load, 3500);
    }

    return cleanup;
  }, [gtmId]);

  return null;
}
