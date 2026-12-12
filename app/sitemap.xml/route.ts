import { NextResponse } from "next/server";
import { SITEMAP_TYPES, SITE_URL } from "@/lib/seo/sitemap-data";

export const revalidate = 86400;

export async function GET() {
  const items = SITEMAP_TYPES.map(
    (type) => `  <sitemap>\n    <loc>${SITE_URL}/sitemaps/${type}.xml</loc>\n  </sitemap>`,
  ).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>\n`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
