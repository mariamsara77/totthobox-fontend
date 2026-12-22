import type { Metadata } from "next";
import { cache } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin,
  Briefcase,
  GraduationCap,
  BookOpen,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import MessageUserButton from "./MessageUserButton";
import UserContentsList, {
  type UserContentItem,
  type UserContentPagination,
} from "./UserContentsList";

export const revalidate = 1800;

interface UserProfileData {
  profile: {
    id: number;
    name: string;
    slug: string;
    avatar: string;
    is_online: boolean;
    is_verified_admin: boolean;
    role_label: string;
    location: string | null;
    bio: string | null;
    education: string | null;
    class_level: string | null;
  };
  contents: UserContentItem[];
  pagination: UserContentPagination;
}

type ProfileFetchResult =
  | { status: "ok"; data: UserProfileData }
  | { status: "not_found"; code?: string }
  | { status: "error" };

function hasVisibleHtmlText(html?: string | null): boolean {
  if (!html) return false;
  const text = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .trim();
  return text.length > 0;
}

const getProfileData = cache(async function getProfileData(
  slug: string,
): Promise<ProfileFetchResult> {
  try {
    const apiBase = (
      process.env.NEXT_PUBLIC_API_BASE_URL || "https://admin.totthobox.com"
    ).replace(/\/+$/, "");
    const url = `${apiBase}/api/users/${encodeURIComponent(slug)}/profile?page=1&per_page=24`;

    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: 1800 },
    });

    if (res.status === 404) {
      let code: string | undefined;
      try {
        const errJson = (await res.json()) as Record<string, unknown>;
        if (typeof errJson?.code === "string") {
          code = errJson.code;
        } else if (typeof errJson?.error_code === "string") {
          code = errJson.error_code;
        } else if (
          JSON.stringify(errJson).includes("PUBLIC_PROFILE_NOT_AVAILABLE")
        ) {
          code = "PUBLIC_PROFILE_NOT_AVAILABLE";
        }
      } catch {
        // Non-JSON 404 body
      }
      return { status: "not_found", code };
    }

    if (!res.ok) {
      return { status: "error" };
    }

    const json = (await res.json()) as {
      success?: boolean;
      data?: UserProfileData;
      code?: string;
    };

    if (!json?.success || !json?.data?.profile) {
      return { status: "error" };
    }

    const contents = Array.isArray(json.data.contents)
      ? json.data.contents
      : [];
    if (contents.length === 0) {
      return {
        status: "not_found",
        code: "PUBLIC_PROFILE_NOT_AVAILABLE",
      };
    }

    return {
      status: "ok",
      data: {
        ...json.data,
        contents,
      },
    };
  } catch {
    return { status: "error" };
  }
});

const SITE_URL = "https://totthobox.com";
const FALLBACK_SOCIAL_IMAGE = `${SITE_URL}/og-image.png`;

function absoluteSocialImage(value?: string | null): string {
  if (!value?.trim()) return FALLBACK_SOCIAL_IMAGE;
  try {
    const url = new URL(value, SITE_URL);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : FALLBACK_SOCIAL_IMAGE;
  } catch {
    return FALLBACK_SOCIAL_IMAGE;
  }
}

function profileDescription(name: string, bio?: string | null): string {
  const cleaned = (
    bio || `${name} এর Totthobox প্রোফাইল, পরিচিতি এবং প্রকাশিত কন্টেন্ট দেখুন।`
  )
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.length > 160
    ? `${cleaned.slice(0, 157).trimEnd()}...`
    : cleaned;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getProfileData(slug);

  if (result.status !== "ok") {
    return {
      title:
        result.status === "not_found"
          ? "প্রোফাইল পাওয়া যায়নি"
          : "প্রোফাইল লোড করা যায়নি",
      robots: { index: false, follow: true },
    };
  }

  const { profile } = result.data;
  const title = `${profile.name} — প্রোফাইল`;
  const description = profileDescription(profile.name, profile.bio);
  const canonical = `${SITE_URL}/users/${encodeURIComponent(profile.slug || slug)}`;
  const image = absoluteSocialImage(profile.avatar);
  const socialTitle = `${title} | Totthobox`;

  return {
    title,
    description,
    robots: {
      index: false,
      follow: true,
    },
    alternates: { canonical },
    openGraph: {
      title: socialTitle,
      description,
      url: canonical,
      siteName: "Totthobox",
      type: "profile",
      locale: "bn_BD",
      images: [{ url: image, alt: profile.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [{ url: image, alt: profile.name }],
    },
  };
}

export default async function UserProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getProfileData(slug);

  if (result.status === "not_found") {
    notFound();
  }

  if (result.status === "error") {
    return (
      <div className="max-w-2xl mx-auto px-3 sm:px-4 py-12">
        <div
          role="alert"
          className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-6 sm:p-8 text-center space-y-3"
        >
          <AlertTriangle
            className="w-10 h-10 mx-auto text-rose-600 dark:text-rose-400"
            aria-hidden="true"
          />
          <h1 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100">
            প্রোফাইল তথ্য লোড করা যায়নি
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            সাময়িক নেটওয়ার্ক বা সার্ভার সমস্যার কারণে তথ্য আনা সম্ভব হয়নি।
            অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-medium hover:opacity-90 transition"
            >
              হোম পেজে ফিরে যান
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { profile, contents, pagination } = result.data;
  const location = profile.location?.trim() || "";
  const education = profile.education?.trim() || "";
  const classLevel = profile.class_level?.trim() || "";
  const roleLabel = profile.role_label?.trim() || "";
  const hasBio = hasVisibleHtmlText(profile.bio);
  const hasInfoCard = Boolean(location || education || classLevel);

  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-6">
      {/* Profile Header */}
      <header className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row gap-5 sm:gap-6 items-center sm:items-start text-center sm:text-left">
          <div className="relative shrink-0">
            <div className="size-24 sm:size-32 rounded-full overflow-hidden relative border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-3xl font-bold text-zinc-600 dark:text-zinc-300">
              {profile.avatar ? (
                <Image
                  src={profile.avatar}
                  alt={profile.name}
                  fill
                  priority
                  sizes="(max-width: 640px) 96px, 128px"
                  className="object-cover"
                />
              ) : (
                profile.name.charAt(0)
              )}
            </div>
            <span
              title={profile.is_online ? "অনলাইন" : "অফলাইন"}
              aria-label={profile.is_online ? "অনলাইন" : "অফলাইন"}
              className={`absolute bottom-1.5 right-1.5 size-3.5 rounded-full border-2 border-white dark:border-zinc-900 ${
                profile.is_online ? "bg-emerald-500" : "bg-zinc-400"
              }`}
            />
          </div>

          <div className="flex-1 min-w-0 space-y-3">
            <div className="flex items-center justify-center sm:justify-start gap-2.5 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                {profile.name}
              </h1>
              {profile.is_verified_admin && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-teal-50 dark:bg-teal-500/10 text-teal-700 dark:text-teal-400 border border-teal-500/20">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  ভেরিফাইড এডমিন
                </span>
              )}
            </div>

            {(roleLabel || location) && (
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1.5 text-sm text-zinc-600 dark:text-zinc-400">
                {roleLabel && (
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="size-4 shrink-0" aria-hidden="true" />
                    <span>{roleLabel}</span>
                  </span>
                )}
                {location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-4 shrink-0" aria-hidden="true" />
                    <span>{location}</span>
                  </span>
                )}
              </div>
            )}

            <div className="flex justify-center sm:justify-start pt-1">
              <MessageUserButton slug={profile.slug} />
            </div>
          </div>
        </div>
      </header>

      {/* About & Additional Details (only shown when non-empty) */}
      {(hasBio || hasInfoCard) && (
        <section aria-label="ব্যবহারকারীর পরিচিতি" className="space-y-4">
          {hasBio && profile.bio && (
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 p-5 space-y-2">
              <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
                {profile.name} সম্পর্কে
              </h2>
              <div
                className="leading-relaxed text-sm text-zinc-700 dark:text-zinc-300 prose prose-sm dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: profile.bio }}
              />
            </div>
          )}

          {hasInfoCard && (
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 p-5 space-y-3">
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                পরিচিতি তথ্য
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                {location && (
                  <div className="flex items-start gap-2.5">
                    <MapPin
                      className="size-4 text-zinc-500 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <span className="block font-medium text-zinc-800 dark:text-zinc-200">
                        ঠিকানা
                      </span>
                      <p className="text-zinc-600 dark:text-zinc-400">
                        {location}
                      </p>
                    </div>
                  </div>
                )}
                {(education || classLevel) && (
                  <div className="flex items-start gap-2.5">
                    <GraduationCap
                      className="size-4 text-zinc-500 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <span className="block font-medium text-zinc-800 dark:text-zinc-200">
                        শিক্ষা
                      </span>
                      {education && (
                        <p className="text-zinc-600 dark:text-zinc-400">
                          {education}
                        </p>
                      )}
                      {classLevel && (
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                          শ্রেণী: {classLevel}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Published Content */}
      <section aria-label="প্রকাশিত কন্টেন্ট সমূহ" className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-teal-50 dark:bg-teal-500/10 rounded-xl">
            <BookOpen
              className="size-5 text-teal-600 dark:text-teal-400"
              aria-hidden="true"
            />
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100">
            প্রকাশিত কন্টেন্ট সমূহ
          </h2>
          {typeof pagination?.total === "number" && pagination.total > 0 && (
            <span className="ml-auto text-xs text-zinc-500 dark:text-zinc-400">
              মোট {pagination.total.toLocaleString("bn-BD")}টি
            </span>
          )}
        </div>

        <UserContentsList
          key={slug}
          slug={slug}
          initialContents={contents}
          initialPagination={
            pagination || {
              current_page: 1,
              per_page: 24,
              total: contents.length,
              has_more: false,
            }
          }
        />
      </section>
    </div>
  );
}
