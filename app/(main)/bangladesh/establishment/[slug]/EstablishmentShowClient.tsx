"use client";

import Link from "next/link";
import { ArrowLeft, Eye, MapPin, ChevronDown } from "lucide-react";

import InteractiveActions from "./InteractiveActions";
import MediaGallery from "@/components/MediaGallery";
import CommentSection from "@/components/comments/CommentSection";
import CreatorList from "@/components/creators/CreatorList";
import { ViewCounter } from "@/components/tracking/ViewCounter";
import { COMMENTABLE_TYPES } from "@/config/commentables";
import type { Establishment } from "@/types/establishment";
import ArticleDateMeta from "@/components/ArticleDateMeta";
import { normalizeArticleHtml } from "@/lib/content/paragraph-utils";

type Props = {
  establishment: Establishment;
};

export default function EstablishmentShowClient({ establishment }: Props) {
  /*
   * ---------------------------------------------------------
   * Reactions
   * ---------------------------------------------------------
   */
  const reactions = {
    like_count: establishment.reactions?.like_count ?? 0,
    dislike_count: establishment.reactions?.dislike_count ?? 0,
    user_has_liked: establishment.reactions?.user_has_liked ?? false,
    user_has_disliked: establishment.reactions?.user_has_disliked ?? false,
  };

  /*
   * ---------------------------------------------------------
   * Location
   * ---------------------------------------------------------
   */
  const location = [
    establishment.thana,
    establishment.district,
    establishment.division,
  ]
    .filter(Boolean)
    .join(" • ");

  /*
   * ---------------------------------------------------------
   * Media gallery
   * ---------------------------------------------------------
   */
  const media =
    establishment.images && establishment.images.length > 0
      ? establishment.images.map((img) => ({
          url: img.url,
          caption: img.caption || establishment.title,
        }))
      : establishment.image_url
        ? [
            {
              url: establishment.image_url,
              caption: establishment.title,
            },
          ]
        : [];

  return (
    <div className="max-w-2xl mx-auto space-y-6 p-4 sm:p-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
        <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-100 hover:underline">
          হোম
        </Link>

        <span aria-hidden="true">/</span>

        <Link href="/bangladesh/establishment" className="hover:text-zinc-900 dark:hover:text-zinc-100 hover:underline">
          স্থাপনাসমূহ
        </Link>

        <span aria-hidden="true">/</span>

        <span aria-current="page" className="truncate font-medium text-zinc-900 dark:text-zinc-100">{establishment.title}</span>
      </nav>

      {/* Header */}
      <header className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-2">
          {establishment.type_label && (
            <span className="inline-block px-2.5 py-1 rounded-md text-xs bg-zinc-400/10">
              {establishment.type_label}
            </span>
          )}

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {establishment.title}
          </h1>

          {/* সরাসরি উত্তর — API ফিল্ড থেকে, শুধুমাত্র যখন লোকেশন ডেটা আছে */}
          {(establishment.thana || establishment.district) && (
            <p className="text-sm font-medium text-blue-800 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 rounded-xl px-3.5 py-2.5 leading-relaxed">
              <strong>{establishment.title}</strong>{" "}
              {establishment.district ? `${establishment.district}` : ""}
              {establishment.thana ? `, ${establishment.thana}` : ""}
              {establishment.division ? `, ${establishment.division}` : ""}{" "}
              এলাকায় অবস্থিত।
            </p>
          )}

          {location && (
            <p className="text-sm flex items-center gap-1.5 opacity-80">
              <MapPin className="w-4 h-4 shrink-0" />
              {location}
            </p>
          )}

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs bg-zinc-400/10">
            <Eye className="w-3.5 h-3.5" />
            <ViewCounter
              type="establishment"
              slug={establishment.slug}
              initial={establishment.views_count ?? 0}
            />
          </div>

          <ArticleDateMeta
            createdAt={establishment.created_at}
            updatedAt={establishment.updated_at}
          />
        </div>

        {/* Creators */}
        <CreatorList type="establishment-bd" id={establishment.id} />
      </header>

      {/* Media Gallery */}
      {media.length > 0 && (
        <div className="rounded-2xl overflow-hidden">
          <MediaGallery media={media} />
        </div>
      )}

      {/* Description */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold">বিস্তারিত বিবরণ</h2>

        {establishment.description ? (
          <div
            className="prose dark:prose-invert max-w-none text-base leading-[1.8]"
            dangerouslySetInnerHTML={{
              __html: normalizeArticleHtml(establishment.description),
            }}
          />
        ) : (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            এই স্থাপনার বিস্তারিত বিবরণ এখনো যোগ করা হয়নি।
          </p>
        )}
      </section>

      {/* Like / Dislike / Share */}
      <InteractiveActions
        establishmentId={establishment.id}
        initialData={{
          reactions,
          title: establishment.title,
          slug: establishment.slug,
        }}
      />

      {/* Back */}
      <Link
        href="/bangladesh/establishment"
        className="inline-flex items-center gap-2 text-sm hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        স্থাপনা তালিকায় ফিরে যান
      </Link>

      {/* About */}
      <section className="rounded-2xl bg-zinc-400/10 p-5 space-y-3">
        <h2 className="text-lg font-bold">{establishment.title} সম্পর্কে</h2>

        <div className="text-sm leading-relaxed space-y-2 opacity-90">
          <p>
            <strong>{establishment.title}</strong> হলো বাংলাদেশের একটি
            গুরুত্বপূর্ণ স্থাপনা/প্রতিষ্ঠান।
            {establishment.type_label && (
              <>
                {" "}
                এটি <strong>{establishment.type_label}</strong> ধরনের।
              </>
            )}
          </p>

          <p>
            উপরের বিবরণ থেকে বিস্তারিত জানুন। তথ্যবক্স থেকে নির্ভরযোগ্য তথ্য
            সহজেই পেয়ে যান।
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold">প্রায়শই জিজ্ঞাসিত প্রশ্ন</h2>

        <details className="group rounded-xl bg-zinc-400/10 overflow-hidden">
          <summary className="flex items-center justify-between cursor-pointer px-4 py-3 list-none hover:bg-zinc-400/15 transition">
            <span className="text-sm font-medium">
              {establishment.title} কী?
            </span>

            <ChevronDown className="w-4 h-4 group-open:rotate-180 transition shrink-0" />
          </summary>

          <div className="px-4 pb-4 text-sm leading-relaxed border-t border-zinc-400/20 pt-3 opacity-90">
            উপরের “বিস্তারিত বিবরণ” সেকশনে এই স্থাপনার পূর্ণাঙ্গ তথ্য লেখা আছে।
          </div>
        </details>

        <details className="group rounded-xl bg-zinc-400/10 overflow-hidden">
          <summary className="flex items-center justify-between cursor-pointer px-4 py-3 list-none hover:bg-zinc-400/15 transition">
            <span className="text-sm font-medium">
              অন্যান্য স্থাপনা কোথায় দেখব?
            </span>

            <ChevronDown className="w-4 h-4 group-open:rotate-180 transition shrink-0" />
          </summary>

          <div className="px-4 pb-4 text-sm leading-relaxed border-t border-zinc-400/20 pt-3 opacity-90">
            <Link href="/bangladesh/establishment" className="underline">
              স্থাপনাসমূহ
            </Link>{" "}
            তালিকায় ফিরে গিয়ে অন্যান্য প্রতিষ্ঠান দেখতে পারবেন।
          </div>
        </details>
      </section>

      <CommentSection
        type={COMMENTABLE_TYPES.ESTABLISHMENT_BD}
        id={establishment.id}
      />
    </div>
  );
}
