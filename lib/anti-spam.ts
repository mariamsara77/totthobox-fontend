const COOLDOWN_PREFIX = "totthobox_submit_cd_";

export interface AntiSpamOptions {
  honeypotValue: string;
  actionKey: string;
  cooldownMs?: number;
  text?: string;
  minLength?: number;
  maxExternalLinks?: number;
}

export function countExternalLinks(text: string): number {
  const matches = text.match(/https?:\/\/[^\s"'<>)]+/gi) || [];
  let count = 0;
  for (const url of matches) {
    if (!/^https?:\/\/(?:www\.|admin\.)?totthobox\.com(?:\/|$)/i.test(url)) {
      count += 1;
    }
  }
  return count;
}

export function checkClientAntiSpam(opts: AntiSpamOptions): string | null {
  if (opts.honeypotValue.trim().length > 0) {
    return "সন্দেহজনক স্বয়ংক্রিয় সাবমিশন শনাক্ত হয়েছে।";
  }

  if (typeof opts.minLength === "number" && opts.text !== undefined) {
    if (opts.text.trim().length < opts.minLength) {
      return `অনুগ্রহ করে কমপক্ষে ${opts.minLength} অক্ষরের অর্থপূর্ণ বিবরণ লিখুন।`;
    }
  }

  if (typeof opts.maxExternalLinks === "number" && opts.text !== undefined) {
    if (countExternalLinks(opts.text) > opts.maxExternalLinks) {
      return `স্প্যাম প্রতিরোধে সর্বোচ্চ ${opts.maxExternalLinks}টি বাহ্যিক লিংক ব্যবহার করা যাবে।`;
    }
  }

  if (typeof window !== "undefined") {
    const cooldownMs = opts.cooldownMs ?? 15_000;
    const key = `${COOLDOWN_PREFIX}${opts.actionKey}`;
    try {
      const last = Number(localStorage.getItem(key) || "0");
      const remaining = cooldownMs - (Date.now() - last);
      if (remaining > 0) {
        const secs = Math.ceil(remaining / 1000);
        return `অনুগ্রহ করে ${secs} সেকেন্ড অপেক্ষা করে আবার চেষ্টা করুন।`;
      }
    } catch {
      // ignore storage failure
    }
  }

  return null;
}

export function recordClientSubmit(actionKey: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`${COOLDOWN_PREFIX}${actionKey}`, String(Date.now()));
  } catch {
    // ignore storage failure
  }
}
