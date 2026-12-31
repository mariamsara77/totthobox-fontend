import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PostDetailClient from "@/components/community/PostDetailClient";
import ContributorsSection from "@/components/creators/ContributorsSection";
import { getItemCreatorsServer } from "@/lib/api/creators";
import {
  getCommunityPostRobots,
  getPostAuthor,
  getPostImages,
  stripPostFormatting,
} from "@/lib/community";
import { fetchCommunityPostBySlugServer } from "@/lib/server/community";
import { extractContentImage } from "@/lib/seo/extract-content-image";

export const dynamic = "force-dynamic";

interface PostDetailPageProps {
  params: Promise<{ slug: string }>;
}

const getCommunityPost = cache(async (slug: string) => {
  return fetchCommunityPostBySlugServer(slug);
});

export async function generateMetadata({
  params,
}: PostDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getCommunityPost(slug);

  if (!post) {
    return {
      title: "পোস্ট পাওয়া যায়নি",
      robots: { index: false, follow: false },
    };
  }

  const description = (
    post.excerpt ||
    (post.body ? stripPostFormatting(post.body).slice(0, 160) : "") ||
    "তথ্যবক্স কমিউনিটি আলোচনা"
  ).trim();
  const canonicalUrl = `https://totthobox.com/community/${encodeURIComponent(post.slug)}`;
  const images = getPostImages(post);
  const ogImage =
    images[0] ||
    extractContentImage(post) ||
    "https://totthobox.com/og-image.png";
  const robots = getCommunityPostRobots(post);

  return {
    title: post.title,
    description,
    robots,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${post.title} | Totthobox কমিউনিটি`,
      description,
      url: canonicalUrl,
      siteName: "Totthobox",
      type: post.type === "article" ? "article" : "website",
      ...(post.type === "article" && (post.published_at || post.created_at)
        ? { publishedTime: post.published_at || post.created_at }
        : {}),
      ...(post.type === "article" && post.updated_at
        ? { modifiedTime: post.updated_at }
        : {}),
      locale: "bn_BD",
      images: [
        {
          url: ogImage,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${post.title} | Totthobox কমিউনিটি`,
      description,
      images: [{ url: ogImage, alt: post.title }],
    },
  };
}

export default async function CommunityPostDetailPage({
  params,
}: PostDetailPageProps) {
  const { slug } = await params;
  const post = await getCommunityPost(slug);
  if (!post) notFound();

  const creators = await getItemCreatorsServer("community-post", post.id);
  const validCreators = creators.filter((c) => c && c.name && c.slug);
  const primaryCreator = validCreators[0];
  const fallbackAuthor = getPostAuthor(post);
  const schemaAuthorName = primaryCreator?.name || fallbackAuthor.name;
  const schemaAuthorSlug = primaryCreator?.slug || fallbackAuthor.slug;

  const images = getPostImages(post);
  const canonicalUrl = `https://totthobox.com/community/${encodeURIComponent(post.slug)}`;
  const description = (
    post.excerpt ||
    (post.body ? stripPostFormatting(post.body).slice(0, 160) : "") ||
    "তথ্যবক্স কমিউনিটি আলোচনা"
  ).trim();
  const publishedTime = post.published_at || post.created_at;

  const postSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": post.type === "article" ? "Article" : "DiscussionForumPosting",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    headline: post.title,
    description,
    url: canonicalUrl,
    inLanguage: "bn-BD",
    author: {
      "@type": "Person",
      name: schemaAuthorName,
      ...(schemaAuthorSlug
        ? { url: `https://totthobox.com/users/${encodeURIComponent(schemaAuthorSlug)}` }
        : {}),
    },
    ...(validCreators.length > 1
      ? {
          contributor: validCreators.map((c) => ({
            "@type": "Person",
            name: c.name,
            url: `https://totthobox.com/users/${encodeURIComponent(c.slug)}`,
          })),
        }
      : {}),
    publisher: {
      "@type": "Organization",
      name: "Totthobox",
      url: "https://totthobox.com",
      logo: {
        "@type": "ImageObject",
        url: "https://totthobox.com/og-image.png",
      },
    },
    ...(images.length > 0 ? { image: [images[0]] } : {}),
    ...(publishedTime ? { datePublished: publishedTime } : {}),
    ...(post.updated_at ? { dateModified: post.updated_at } : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(postSchema) }}
      />
      <PostDetailClient initialPost={post} creators={creators} />
      <div className="mx-auto max-w-2xl px-3 sm:px-4 pb-8">
        <ContributorsSection
          creators={creators}
          updatedAt={post.updated_at || post.published_at || post.created_at}
        />
      </div>
    </>
  );
}
