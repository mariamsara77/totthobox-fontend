import { hasCertifiedCmp } from "@/lib/consent";

/**
 * Load AdSense only on demand from an eligible, explicitly opted-in AdUnit,
 * and never without an active Google-certified CMP.
 */
export function loadAdSense(clientId?: string) {
  if (
    typeof document === "undefined" ||
    !hasCertifiedCmp() ||
    !/^ca-pub-\d{16}$/.test(clientId ?? "") ||
    document.querySelector("script[data-totthobox-adsense]")
  ) {
    return;
  }

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + clientId;
  script.crossOrigin = "anonymous";
  script.dataset.totthoboxAdsense = "1";
  document.head.appendChild(script);
}
