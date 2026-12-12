#!/usr/bin/env node
import fs from "node:fs";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const SITEMAP_FILE = process.argv[2] || "audit/after-05-metadata/sitemap.txt";

function validateNode(node, url) {
  const errors = [];
  const type = Array.isArray(node["@type"]) ? node["@type"][0] : node["@type"];
  if (!type) {
    errors.push(`${url}: missing @type`);
    return errors;
  }

  if (type === "Organization") {
    if (!node.name || !node.url) errors.push(`${url}: Organization missing name or url`);
  } else if (type === "WebSite") {
    if (!node.name || !node.url) errors.push(`${url}: WebSite missing name or url`);
  } else if (type === "BreadcrumbList") {
    if (!Array.isArray(node.itemListElement) || node.itemListElement.length === 0) {
      errors.push(`${url}: BreadcrumbList missing itemListElement`);
    }
  } else if (type === "Article") {
    if (!node.headline || !node.author || !node.publisher) {
      errors.push(`${url}: Article missing headline, author, or publisher`);
    }
  } else if (type === "WebApplication" || type === "SoftwareApplication") {
    if (!node.name || !node.applicationCategory) {
      errors.push(`${url}: ${type} missing name or applicationCategory`);
    }
  } else if (type === "Event") {
    if (!node.name || !node.startDate) {
      errors.push(`${url}: Event missing name or startDate`);
    }
  } else if (type === "FAQPage") {
    if (!Array.isArray(node.mainEntity) || node.mainEntity.length === 0) {
      errors.push(`${url}: FAQPage missing mainEntity`);
    }
  }
  return errors;
}

async function main() {
  const sampleUrls = fs.existsSync(SITEMAP_FILE)
    ? fs
        .readFileSync(SITEMAP_FILE, "utf8")
        .trim()
        .split(/\r?\n/)
        .slice(0, 60)
        .map((u) => u.replace(/^https:\/\/totthobox\.com/, "") || "/")
    : ["/", "/tools/age-calculator", "/converter/land", "/bangla/holiday/english-new-year", "/bangla/calendar"];

  let totalScripts = 0;
  const allErrors = [];

  for (const p of sampleUrls) {
    const res = await fetch(`${BASE}${p}`).catch(() => null);
    if (!res || !res.ok) continue;
    const html = await res.text();
    const matches = [...html.matchAll(/<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    for (const m of matches) {
      totalScripts++;
      try {
        const parsed = JSON.parse(m[1]);
        const nodes = Array.isArray(parsed["@graph"])
          ? parsed["@graph"]
          : Array.isArray(parsed)
            ? parsed
            : [parsed];
        for (const n of nodes) {
          allErrors.push(...validateNode(n, p));
        }
      } catch (err) {
        allErrors.push(`${p}: invalid JSON-LD (${err.message})`);
      }
    }
  }

  console.log(
    JSON.stringify(
      {
        checkedUrls: sampleUrls.length,
        totalJsonLdScripts: totalScripts,
        errorCount: allErrors.length,
        errors: allErrors,
      },
      null,
      2,
    ),
  );
  if (allErrors.length > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
