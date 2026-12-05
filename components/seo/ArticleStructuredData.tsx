import React from "react";

const SITE_URL = "https://totthobox.com";
const DEFAULT_LOGO_URL = `${SITE_URL}/og-image.png`;

export interface ArticleStructuredDataContributor {
  name: string;
  slug: string;
}

export interface ArticleStructuredDataProps {
  title: string;
  description: string;
  url: string;
  publishedTime?: string | null;
  modifiedTime?: string | null;
  imageUrl?: string | null;
  section?: string;
  contributors?: ArticleStructuredDataContributor[] | null;
}

export default function ArticleStructuredData({
  title,
  description,
  url,
  publishedTime,
  modifiedTime,
  imageUrl,
  section,
  contributors,
}: ArticleStructuredDataProps) {
  const validContributors = Array.isArray(contributors)
    ? contributors.filter((c) => c && c.name && c.slug)
    : [];

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    headline: title,
    description,
    inLanguage: "bn-BD",
    author: {
      "@type": "Organization",
      name: "Totthobox",
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      name: "Totthobox",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: DEFAULT_LOGO_URL,
      },
    },
  };

  if (imageUrl) {
    schema.image = [imageUrl];
  }
  if (section) {
    schema.articleSection = section;
  }
  if (publishedTime) {
    schema.datePublished = publishedTime;
  }
  if (modifiedTime) {
    schema.dateModified = modifiedTime;
  }
  if (validContributors.length > 0) {
    schema.contributor = validContributors.map((c) => ({
      "@type": "Person",
      name: c.name,
      url: `${SITE_URL}/users/${encodeURIComponent(c.slug)}`,
    }));
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
