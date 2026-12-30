import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";

let cachedFont: Buffer | null = null;

function getBanglaFont(): Buffer | null {
  if (cachedFont) return cachedFont;
  try {
    // Satori (ImageResponse) supports .ttf / .otf / .woff (not .woff2).
    const fontPath = path.join(process.cwd(), "app", "fonts", "hind-siliguri-bengali-700.ttf");
    if (!fs.existsSync(fontPath)) return null;
    cachedFont = fs.readFileSync(fontPath);
    return cachedFont;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const title = (searchParams.get("title") || "তথ্যবক্স — ডিজিটাল সেবা ও তথ্যভান্ডার").slice(0, 100);
  const section = (searchParams.get("section") || "Totthobox").slice(0, 40);

  const fontData = getBanglaFont();

  // Fall back to the static OG image whenever the Bangla .ttf font file is unavailable
  // (footer also contains Bangla text, so skipping avoids tofu squares).
  if (!fontData) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: new URL("/og-image.png", request.url).toString(),
        "Cache-Control": "no-store",
      },
    });
  }

  try {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "64px",
            background: "linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #0f766e 100%)",
            color: "#f8fafc",
            fontFamily: fontData ? "Hind Siliguri, sans-serif" : "sans-serif",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: "24px",
              color: "#5eead4",
              fontWeight: 700,
            }}
          >
            <span>{section}</span>
          </div>

          <div
            style={{
              fontSize: "52px",
              lineHeight: 1.3,
              fontWeight: 700,
              color: "#ffffff",
              maxWidth: "1040px",
            }}
          >
            {title}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderTop: "1px solid rgba(255,255,255,0.2)",
              paddingTop: "24px",
              fontSize: "24px",
              color: "#cbd5e1",
            }}
          >
            <span>তথ্যবক্স · Totthobox</span>
            <span>totthobox.com</span>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
        headers: {
          "Cache-Control":
            "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
        },
        ...(fontData
          ? {
              fonts: [
                {
                  name: "Hind Siliguri",
                  data: fontData,
                  style: "normal",
                  weight: 700,
                },
              ],
            }
          : {}),
      },
    );
  } catch {
    return new Response(null, {
      status: 302,
      headers: {
        Location: new URL("/og-image.png", request.url).toString(),
        "Cache-Control": "no-store",
      },
    });
  }
}
