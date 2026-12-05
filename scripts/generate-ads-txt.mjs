import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;

// This script runs directly with Node (outside the Next.js runtime), so load
// the same .env* files that Next.js uses before evaluating AdSense settings.
loadEnvConfig(process.cwd());

const clientId =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() ||
  process.env.NEXT_PUBLIC_ADSENSE_ID?.trim() ||
  "";

const adsenseEnabled = process.env.ADSENSE_ENABLED === "true";
const cmpReady = process.env.ADSENSE_CMP_READY === "true";

const match =
  adsenseEnabled && cmpReady ? clientId.match(/^ca-pub-(\d{16})$/) : null;

const lines = ["# Totthobox Google AdSense seller information"];

if (match) {
  lines.push("google.com, pub-" + match[1] + ", DIRECT, f08c47fec0942fa0");
} else {
  lines.push(
    "# AdSense seller entry is omitted unless ADSENSE_ENABLED, ADSENSE_CMP_READY and a valid NEXT_PUBLIC_ADSENSE_CLIENT are configured.",
  );
}

const outputPath = resolve(
  process.argv[2] ?? fileURLToPath(new URL("../public/ads.txt", import.meta.url)),
);
await writeFile(outputPath, lines.join("\n") + "\n", "utf8");
