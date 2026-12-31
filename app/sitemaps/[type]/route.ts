import { NextResponse } from "next/server";
import {
  getSitemapEntries,
  SITEMAP_TYPES,
  type SitemapType,
} from "@/lib/seo/sitemap-data";

export const revalidate = 86400;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ type: string }> },
) {
  const { type: rawType } = await context.params;
  const cleanType = rawType.replace(/\.xml$/i, "") as SitemapType;

  if (!SITEMAP_TYPES.includes(cleanType)) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const entries = await getSitemapEntries(cleanType);
  const urlsXml = entries
    .map((entry) => {
      const parts = [`    <loc>${escapeXml(entry.url)}</loc>`];
      if (entry.lastModified) {
        parts.push(`    <lastmod>${entry.lastModified.toISOString()}</lastmod>`);
      }
      if (entry.changeFrequency) {
        parts.push(`    <changefreq>${entry.changeFrequency}</changefreq>`);
      }
      if (typeof entry.priority === "number") {
        parts.push(`    <priority>${entry.priority.toFixed(1)}</priority>`);
      }
      if (entry.images && entry.images.length > 0) {
        for (const img of entry.images) {
          parts.push(
            `    <image:image>\n      <image:loc>${escapeXml(img.url)}</image:loc>${img.alt ? `\n      <image:title>${escapeXml(img.alt)}</image:title>` : ""}\n    </image:image>`,
          );
        }
      }
      return `  <url>\n${parts.join("\n")}\n  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urlsXml}\n</urlset>\n`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
