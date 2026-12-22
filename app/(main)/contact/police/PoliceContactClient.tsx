"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import useSWRInfinite from "swr/infinite";
import { toDialNumbers } from "@/lib/phone";
import {
  Search,
  Phone,
  PhoneCall,
  MapPin,
  Mail,
  Share2,
  Copy,
  Check,
  ShieldCheck,
  Loader2,
  X,
  RotateCcw,
  AlertTriangle,
} from "lucide-react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://admin.totthobox.com";

const fetcher = async (url: string): Promise<ContactsApiResponse> => {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json();
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  icon?: string;
  description?: string | null;
};

export type Contact = {
  id: number;
  name: string;
  phone?: string | null;
  alt_phone?: string | null;
  email?: string | null;
  address?: string | null;
  type?: string | null;
  designation?: string | null;
  division?: string | null;
  district?: string | null;
  thana?: string | null;
};

export type ContactsApiResponse = {
  data?: Contact[];
  meta?: {
    current_page?: number;
    last_page?: number;
    per_page?: number;
    total?: number;
    has_more?: boolean;
  };
};

type LocationOption = {
  id: number;
  name: string;
};

type Props = {
  category: Category;
  initialContactsData?: ContactsApiResponse | null;
  initialSearch?: string;
};

export default function PoliceContactClient({
  category,
  initialContactsData,
  initialSearch = "",
}: Props) {
  const router = useRouter();
  const pathname = usePathname();

  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);

  const [divisionId, setDivisionId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [thanaId, setThanaId] = useState("");
  const [types, setTypes] = useState<string[]>([]);

  const [divisions, setDivisions] = useState<LocationOption[]>([]);
  const [districts, setDistricts] = useState<LocationOption[]>([]);
  const [thanas, setThanas] = useState<LocationOption[]>([]);
  const [contactTypes, setContactTypes] = useState<string[]>([]);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [sharedId, setSharedId] = useState<number | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_BASE}/api/contacts/divisions`, { signal: controller.signal })
      .then((r) => r.json())
      .then((j) => setDivisions(j.data || []))
      .catch(() => {});

    fetch(`${API_BASE}/api/contacts/types?category_id=${category.id}`, {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((j) => setContactTypes(j.data || []))
      .catch(() => {});

    return () => controller.abort();
  }, [category.id]);

  useEffect(() => {
    if (!divisionId) return;
    const controller = new AbortController();
    fetch(`${API_BASE}/api/contacts/districts?division_id=${divisionId}`, {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((j) => setDistricts(j.data || []))
      .catch(() => {});
    return () => controller.abort();
  }, [divisionId]);

  useEffect(() => {
    if (!districtId) return;
    const controller = new AbortController();
    fetch(`${API_BASE}/api/contacts/thanas?district_id=${districtId}`, {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((j) => setThanas(j.data || []))
      .catch(() => {});
    return () => controller.abort();
  }, [districtId]);

  const handleDivisionChange = useCallback((value: string) => {
    setDivisionId(value);
    setDistrictId("");
    setThanaId("");
    setDistricts([]);
    setThanas([]);
  }, []);

  const handleDistrictChange = useCallback((value: string) => {
    setDistrictId(value);
    setThanaId("");
    setThanas([]);
  }, []);

  // Keep ?search= in sync without unnecessary router.replace on initial mount
  useEffect(() => {
    const currentUrlSearch =
      new URLSearchParams(window.location.search).get("search") || "";
    const trimmed = debouncedSearch.trim();
    if (currentUrlSearch === trimmed) return;

    const params = new URLSearchParams();
    if (trimmed) params.set("search", trimmed);
    const q = params.toString();
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
  }, [debouncedSearch, pathname, router]);

  const getKey = useCallback(
    (pageIndex: number, previousPageData: ContactsApiResponse | null) => {
      if (previousPageData && !previousPageData.meta?.has_more) return null;

      const params = new URLSearchParams();
      params.set("category_id", String(category.id));
      params.set("page", String(pageIndex + 1));
      params.set("per_page", "15");
      if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
      if (divisionId) params.set("division_id", divisionId);
      if (districtId) params.set("district_id", districtId);
      if (thanaId) params.set("thana_id", thanaId);
      types.forEach((t) => params.append("types[]", t));

      return `${API_BASE}/api/contacts?${params.toString()}`;
    },
    [category.id, debouncedSearch, divisionId, districtId, thanaId, types],
  );

  const useInitialFallback = Boolean(initialContactsData && !initialSearch);

  const { data, size, setSize, isValidating, error, mutate } = useSWRInfinite(
    getKey,
    fetcher,
    {
      fallbackData: useInitialFallback ? [initialContactsData!] : undefined,
      revalidateFirstPage: false,
      revalidateOnFocus: false,
      revalidateIfStale: !useInitialFallback,
      revalidateOnMount: !useInitialFallback,
    },
  );

  const contacts: Contact[] = useMemo(
    () => (data ? data.flatMap((p) => p.data || []) : []),
    [data],
  );
  const hasMore = data?.[data.length - 1]?.meta?.has_more ?? false;
  const total = data?.[0]?.meta?.total ?? 0;
  const isLoading = !data && !error;

  const hasLoadedInitial = React.useRef(false);
  useEffect(() => {
    if (!hasLoadedInitial.current) {
      hasLoadedInitial.current = true;
      return;
    }
    setSize(1);
  }, [debouncedSearch, divisionId, districtId, thanaId, types, setSize]);

  const divisionName =
    divisions.find((d) => String(d.id) === divisionId)?.name || "";
  const districtName =
    districts.find((d) => String(d.id) === districtId)?.name || "";
  const thanaName = thanas.find((t) => String(t.id) === thanaId)?.name || "";

  let h1 = `জরুরী ${category.name} ফোন নাম্বার`;
  let sub = "সারাদেশের থানা, ডিউটি অফিসার ও পুলিশ ইউনিটের যোগাযোগ নম্বরসমূহ";

  if (debouncedSearch.trim()) {
    h1 = `"${debouncedSearch.trim()}" খোঁজার ফলাফল`;
    sub = `${category.name} বিভাগে মিল থাকা যোগাযোগ নম্বর`;
  } else if (thanaName) {
    h1 = `${thanaName} — ${category.name} নম্বর`;
    sub = [districtName, divisionName].filter(Boolean).join(", ");
  } else if (districtName) {
    h1 = `${districtName} জেলার ${category.name} নম্বর`;
    sub = divisionName ? `${divisionName} বিভাগ` : "জেলাভিত্তিক তালিকা";
  } else if (divisionName) {
    h1 = `${divisionName} বিভাগের ${category.name} নম্বর`;
    sub = "বিভাগভিত্তিক জরুরী যোগাযোগ";
  }

  const hasFilters = !!(
    search ||
    divisionId ||
    districtId ||
    thanaId ||
    types.length
  );

  const resetFilters = useCallback(() => {
    setSearch("");
    setDebouncedSearch("");
    setDivisionId("");
    setDistrictId("");
    setThanaId("");
    setDistricts([]);
    setThanas([]);
    setTypes([]);
  }, []);

  const toggleType = useCallback((type: string) => {
    setTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type],
    );
  }, []);

  const copyPhone = useCallback(async (phone: string, key: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }, []);

  const shareContact = useCallback(async (contact: Contact) => {
    const location = [contact.thana, contact.district, contact.division]
      .filter(Boolean)
      .join(", ");
    const lines = [
      contact.name,
      location,
      contact.phone ? `ফোন: ${contact.phone}` : "",
      contact.alt_phone ? `বিকল্প ফোন: ${contact.alt_phone}` : "",
      contact.address ? `ঠিকানা: ${contact.address}` : "",
    ].filter(Boolean);
    const text = lines.join("\n");

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${contact.name}${location ? ` — ${location}` : ""}`,
          text,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to clipboard if not aborted
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      setSharedId(contact.id);
      setTimeout(() => {
        setSharedId((curr) => (curr === contact.id ? null : curr));
      }, 2000);
    } catch {
      // Ignore clipboard failure
    }
  }, []);

  return (
    <div className="max-w-3xl mx-auto space-y-6 px-3 sm:px-4 py-4 sm:py-6">
      {/* Header */}
      <header className="space-y-2.5 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent-ink)] text-xs font-semibold">
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <span>বাংলাদেশ পুলিশ ডিরেক্টরি</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          {h1}
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{sub}</p>
      </header>

      {/* Emergency 999 Quick Banner */}
      <div
        role="region"
        aria-label="জাতীয় জরুরি সেবা ৯৯৯"
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/5 px-4 py-3.5"
      >
        <div className="flex items-start sm:items-center gap-3">
          <div className="size-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
            <PhoneCall className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-rose-900 dark:text-rose-200">
              তাৎক্ষণিক বিপদে জাতীয় জরুরি সেবা ৯৯৯
            </p>
            <p className="text-xs text-rose-800/80 dark:text-rose-300/80">
              ২৪ ঘণ্টা টোল-ফ্রি পুলিশ, ফায়ার সার্ভিস ও অ্যাম্বুলেন্স সহায়তা
            </p>
          </div>
        </div>
        <a
          href="tel:999"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 shrink-0"
        >
          <Phone className="w-4 h-4" aria-hidden="true" />
          ৯৯৯-এ কল করুন
        </a>
      </div>

      {/* Search & Filters Card */}
      <section
        aria-label="খোঁজা ও ফিল্টার"
        className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 p-4 sm:p-5 space-y-4"
      >
        <div className="flex gap-2">
          <div className="relative flex-1">
            <label htmlFor="police-search" className="sr-only">
              থানা, জেলা বা ঠিকানা দিয়ে খুঁজুন
            </label>
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="police-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="থানা, জেলা, পদবি বা ঠিকানা দিয়ে খুঁজুন..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] transition"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setDebouncedSearch("");
                }}
                aria-label="অনুসন্ধান লেখা মুছুন"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs sm:text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] shrink-0"
              title="সব ফিল্টার মুছুন"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">রিসেট</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label
              htmlFor="police-division"
              className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1"
            >
              বিভাগ
            </label>
            <select
              id="police-division"
              value={divisionId}
              onChange={(e) => handleDivisionChange(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm px-3 py-2.5 outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
            >
              <option value="">সব বিভাগ</option>
              {divisions.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="police-district"
              className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1"
            >
              জেলা
            </label>
            <select
              id="police-district"
              value={districtId}
              onChange={(e) => handleDistrictChange(e.target.value)}
              disabled={!divisionId}
              className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm px-3 py-2.5 outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] disabled:opacity-50"
            >
              <option value="">সব জেলা</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="police-thana"
              className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1"
            >
              থানা
            </label>
            <select
              id="police-thana"
              value={thanaId}
              onChange={(e) => setThanaId(e.target.value)}
              disabled={!districtId}
              className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm px-3 py-2.5 outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] disabled:opacity-50"
            >
              <option value="">সব থানা</option>
              {thanas.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {contactTypes.length > 0 && (
          <div className="pt-1">
            <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-2">
              ধরণ অনুযায়ী ফিল্টার
            </p>
            <div className="flex flex-wrap gap-2">
              {contactTypes.map((type) => {
                const active = types.includes(type);
                return (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleType(type)}
                    className={`inline-flex items-center gap-1.5 text-xs sm:text-sm px-3 py-1.5 rounded-lg border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] ${
                      active
                        ? "border-[var(--accent-ink)] bg-[var(--accent-soft)] text-[var(--accent-ink)] font-medium"
                        : "border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    <span>{type}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Live Result Count */}
      <div
        aria-live="polite"
        className="flex items-center justify-between text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 px-1"
      >
        {!isLoading && !error ? (
          <p>
            মোট <strong>{total.toLocaleString("bn-BD")}</strong>টি ফলাফল পাওয়া
            গেছে
            {contacts.length > 0 && total > contacts.length
              ? ` (দেখানো হচ্ছে ${contacts.length.toLocaleString("bn-BD")}টি)`
              : ""}
          </p>
        ) : (
          <span />
        )}
        {isValidating && !isLoading && (
          <span className="inline-flex items-center gap-1.5 text-xs">
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            আপডেট হচ্ছে...
          </span>
        )}
      </div>

      {/* Contact List */}
      <section aria-label="পুলিশ যোগাযোগ তালিকা" className="space-y-3.5">
        {isLoading ? (
          <div className="space-y-3.5" aria-label="তালিকা লোড হচ্ছে">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 p-4 sm:p-5 animate-pulse min-h-40"
              >
                <div className="flex gap-3.5">
                  <div className="size-11 rounded-full bg-zinc-200 dark:bg-zinc-800 shrink-0" />
                  <div className="flex-1 space-y-2.5 pt-1">
                    <div className="h-4 w-2/3 rounded bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-3 w-1/2 rounded bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-12 w-full rounded-xl bg-zinc-200/70 dark:bg-zinc-800/70 mt-3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error && contacts.length === 0 ? (
          <div
            role="alert"
            className="text-center py-12 px-4 rounded-2xl border border-rose-500/30 bg-rose-500/5 space-y-3"
          >
            <AlertTriangle
              className="w-9 h-9 mx-auto text-rose-600 dark:text-rose-400"
              aria-hidden="true"
            />
            <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              তথ্য লোড করতে সমস্যা হয়েছে
            </p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              আপনার ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।
            </p>
            <button
              type="button"
              onClick={() => mutate()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-medium hover:opacity-90 transition"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              আবার চেষ্টা করুন
            </button>
          </div>
        ) : contacts.length === 0 ? (
          <div className="text-center py-14 px-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-900/30 space-y-3">
            <Phone
              className="w-9 h-9 mx-auto text-zinc-400"
              aria-hidden="true"
            />
            <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              কোনো পুলিশ যোগাযোগ নম্বর পাওয়া যায়নি
            </p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              অনুসন্ধানের শব্দ পরিবর্তন করুন অথবা অন্য বিভাগ/জেলা নির্বাচন করুন।
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-ink)] text-sm font-medium hover:opacity-90 transition"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                সব ফিল্টার মুছুন
              </button>
            )}
          </div>
        ) : (
          contacts.map((contact) => {
            const location = [contact.thana, contact.district, contact.division]
              .filter(Boolean)
              .join(", ");
            const primaryDial = toDialNumbers(contact.phone)[0];
            const altDial = toDialNumbers(contact.alt_phone)[0];
            const copyKey = `phone-${contact.id}`;
            const isCopied = copiedKey === copyKey;
            const isShared = sharedId === contact.id;

            return (
              <article
                key={contact.id}
                className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 sm:p-5 space-y-4 transition hover:border-zinc-300 dark:hover:border-zinc-700"
              >
                {/* Card Header */}
                <div className="flex items-start gap-3.5">
                  <div className="size-11 rounded-full bg-[var(--accent-soft)] text-[var(--accent-ink)] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-50">
                        {contact.name}
                      </h2>
                      {contact.type && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20">
                          {contact.type}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                      {location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {location}
                        </span>
                      )}
                      {contact.designation &&
                        contact.designation !== contact.name && (
                          <span>• {contact.designation}</span>
                        )}
                    </div>
                  </div>
                </div>

                {/* Contact Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl p-3.5 text-sm">
                  {contact.phone && (
                    <div className="flex items-center gap-2 min-w-0">
                      <Phone
                        className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                        aria-hidden="true"
                      />
                      {primaryDial ? (
                        <a
                          href={`tel:${primaryDial.tel}`}
                          className="font-mono font-medium text-zinc-900 dark:text-zinc-100 hover:underline truncate"
                        >
                          {contact.phone}
                        </a>
                      ) : (
                        <span className="font-mono truncate">{contact.phone}</span>
                      )}
                    </div>
                  )}

                  {contact.alt_phone && (
                    <div className="flex items-center gap-2 min-w-0">
                      <Phone
                        className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0"
                        aria-hidden="true"
                      />
                      {altDial ? (
                        <a
                          href={`tel:${altDial.tel}`}
                          className="font-mono text-zinc-700 dark:text-zinc-300 hover:underline truncate"
                        >
                          {contact.alt_phone}
                        </a>
                      ) : (
                        <span className="font-mono opacity-80 truncate">
                          {contact.alt_phone}
                        </span>
                      )}
                    </div>
                  )}

                  {contact.email && (
                    <div className="flex items-center gap-2 col-span-full min-w-0">
                      <Mail
                        className="w-4 h-4 text-zinc-500 shrink-0"
                        aria-hidden="true"
                      />
                      <a
                        href={`mailto:${contact.email}`}
                        className="text-zinc-700 dark:text-zinc-300 hover:underline truncate"
                      >
                        {contact.email}
                      </a>
                    </div>
                  )}

                  {contact.address && (
                    <div className="flex items-start gap-2 col-span-full">
                      <MapPin
                        className="w-4 h-4 text-zinc-500 mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-zinc-700 dark:text-zinc-300">
                        {contact.address}
                      </span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2 justify-end pt-1">
                  {primaryDial && (
                    <a
                      href={`tel:${primaryDial.tel}`}
                      aria-label={`${contact.name}${location ? ` (${location})` : ""} নম্বরে কল করুন`}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-medium hover:opacity-90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
                    >
                      <Phone className="w-4 h-4" aria-hidden="true" />
                      কল করুন
                    </a>
                  )}

                  {contact.phone && (
                    <button
                      type="button"
                      onClick={() => copyPhone(contact.phone!, copyKey)}
                      aria-label={`${contact.name} এর ফোন নম্বর কপি করুন`}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/60 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
                    >
                      {isCopied ? (
                        <>
                          <Check
                            className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
                            aria-hidden="true"
                          />
                          <span>কপি হয়েছে</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" aria-hidden="true" />
                          <span>কপি</span>
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => shareContact(contact)}
                    aria-label={`${contact.name} এর যোগাযোগ তথ্য শেয়ার করুন`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/60 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
                  >
                    {isShared ? (
                      <>
                        <Check
                          className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>তথ্য কপি হয়েছে</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4" aria-hidden="true" />
                        <span>শেয়ার</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* Inline error when existing contacts are visible */}
      {error && contacts.length > 0 && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/5 px-4 py-3 text-sm"
        >
          <span className="text-rose-900 dark:text-rose-200">
            আরও তথ্য লোড করতে সমস্যা হয়েছে।
          </span>
          <button
            type="button"
            onClick={() => mutate()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-medium hover:opacity-90 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            আবার চেষ্টা করুন
          </button>
        </div>
      )}

      {/* Pagination / Load More */}
      {hasMore && !error && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setSize(size + 1)}
            disabled={isValidating}
            className="px-6 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-800 transition disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
          >
            {isValidating ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                লোড হচ্ছে...
              </span>
            ) : (
              "আরও দেখুন"
            )}
          </button>
        </div>
      )}
    </div>
  );
}
