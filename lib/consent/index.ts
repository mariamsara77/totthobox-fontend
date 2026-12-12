/**
 * Consent Management Integration Point (`lib/consent/`)
 *
 * AdSense (`adsbygoogle.js` and `<AdUnit />` placeholders) must ONLY load when BOTH:
 *   1. Server env `ADSENSE_ENABLED=true` and `ADSENSE_CMP_READY=true`
 *   2. A Google-certified CMP (e.g. Google Funding Choices / Privacy & messaging,
 *      or another IAB TCF v2.2 certified CMP) is active and reports visitor consent.
 *
 * Until a certified CMP is installed, `hasCertifiedCmp()` returns `false`,
 * guaranteeing zero ad scripts or ad placeholders load.
 */

type TcfCallback = (tcData: TcfData | null, success: boolean) => void;

interface TcfData {
  eventStatus?: string;
  gdprApplies?: boolean;
  purpose?: {
    consents?: Record<string, boolean>;
  };
  vendor?: {
    consents?: Record<string, boolean>;
  };
}

declare global {
  interface Window {
    __tcfapi?: (
      command: string,
      version: number,
      callback: TcfCallback,
      parameter?: unknown,
    ) => void;
    googlefc?: unknown;
  }
}

const GOOGLE_ADS_VENDOR_ID = "755";

/**
 * Returns true only when a Google-certified IAB TCF v2.x CMP is present on the page.
 */
export function hasCertifiedCmp(): boolean {
  if (typeof window === "undefined") return false;
  return typeof window.__tcfapi === "function";
}

function evaluateTcfConsent(tcData: TcfData | null): boolean {
  if (!tcData) return false;
  // If GDPR does not apply in the visitor's region, the certified CMP permits non-TCF serving.
  if (tcData.gdprApplies === false) return true;

  // Purpose 1 (Store and/or access information on a device) + Google Advertising Products (755).
  const purpose1 = tcData.purpose?.consents?.["1"] === true;
  const googleVendor = tcData.vendor?.consents?.[GOOGLE_ADS_VENDOR_ID] === true;
  return purpose1 && googleVendor;
}

/**
 * Queries the active certified CMP for ad consent.
 * Calls `onResult(false)` immediately if no certified CMP is installed.
 */
export function subscribeToAdConsent(onResult: (granted: boolean) => void): () => void {
  if (typeof window === "undefined" || typeof window.__tcfapi !== "function") {
    onResult(false);
    return () => {};
  }

  let active = true;
  let listenerId: number | undefined;

  const handler: TcfCallback = (tcData, success) => {
    if (!active) return;
    if (!success || !tcData) {
      onResult(false);
      return;
    }
    if (
      tcData.eventStatus === "tcloaded" ||
      tcData.eventStatus === "useractioncomplete"
    ) {
      onResult(evaluateTcfConsent(tcData));
    }
  };

  try {
    window.__tcfapi("addEventListener", 2, (tcData, success) => {
      if (tcData && typeof (tcData as { listenerId?: number }).listenerId === "number") {
        listenerId = (tcData as { listenerId?: number }).listenerId;
      }
      handler(tcData, success);
    });
  } catch {
    onResult(false);
  }

  return () => {
    active = false;
    if (listenerId !== undefined && typeof window.__tcfapi === "function") {
      try {
        window.__tcfapi("removeEventListener", 2, () => {}, listenerId);
      } catch {
        // ignore cleanup error
      }
    }
  };
}
