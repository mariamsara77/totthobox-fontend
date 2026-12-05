export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NextRequest, NextResponse } from "next/server";
import { getAuthToken } from "@/lib/auth/session";
import { laravelFetch } from "@/lib/server/laravel";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0, must-revalidate",
};

function resolveBearerToken(
  request: NextRequest,
  cookieToken: string | null,
): string | null {
  if (cookieToken && cookieToken.trim().length > 0) {
    return cookieToken.trim();
  }
  const authHeader = request.headers.get("authorization");
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    const raw = authHeader.slice(7).trim();
    return raw.length > 0 ? raw : null;
  }
  return null;
}

function resolveClientIp(request: NextRequest): string | null {
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwardedFirst = request.headers
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  return forwardedFirst || null;
}

function buildForwardHeaders(
  request: NextRequest,
  visitorId: string | null,
): Record<string, string> {
  const headers: Record<string, string> = {};

  const ua = request.headers.get("user-agent")?.trim();
  if (ua) {
    headers["User-Agent"] = ua;
  }

  const clientIp = resolveClientIp(request);
  if (clientIp) {
    headers["X-Forwarded-For"] = clientIp;
    headers["X-Real-IP"] = clientIp;
  }

  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) {
    headers["CF-Connecting-IP"] = cfIp;
  }

  if (visitorId) {
    headers["X-Visitor-Id"] = visitorId;
  }

  return headers;
}

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json().catch(() => null);
    if (!payload || typeof payload !== "object") {
      return NextResponse.json(
        { counted: false, error: "Invalid request body." },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    const record = payload as Record<string, unknown>;
    const type = typeof record.type === "string" ? record.type.trim() : "";
    const key = typeof record.key === "string" ? record.key.trim() : "";

    if (!type || !key) {
      return NextResponse.json(
        { counted: false, error: "Both type and key are required." },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    const headerVisitorId = request.headers.get("x-visitor-id")?.trim() || "";
    const bodyVisitorId =
      typeof record.visitor_id === "string" ? record.visitor_id.trim() : "";
    const resolvedVisitorId = headerVisitorId || bodyVisitorId || null;

    const cookieToken = await getAuthToken().catch(() => null);
    const token = resolveBearerToken(request, cookieToken);
    const forwardHeaders = buildForwardHeaders(request, resolvedVisitorId);

    const laravelRes = await laravelFetch("/views", {
      method: "POST",
      token,
      headers: forwardHeaders,
      body: JSON.stringify({
        type,
        key,
        ...(resolvedVisitorId ? { visitor_id: resolvedVisitorId } : {}),
      }),
      timeoutMs: 5000,
    });

    const data = await laravelRes.json().catch(() => null);

    if (!laravelRes.ok) {
      const errorMessage =
        data &&
        typeof data === "object" &&
        typeof (data as Record<string, unknown>).message === "string"
          ? ((data as Record<string, unknown>).message as string)
          : "View tracking request failed.";

      return NextResponse.json(
        { counted: false, error: errorMessage },
        { status: laravelRes.status, headers: NO_STORE_HEADERS },
      );
    }

    if (!data || typeof data !== "object") {
      return NextResponse.json(
        { counted: false, error: "Invalid upstream response." },
        { status: 502, headers: NO_STORE_HEADERS },
      );
    }

    return NextResponse.json(data, {
      status: laravelRes.status,
      headers: NO_STORE_HEADERS,
    });
  } catch {
    return NextResponse.json(
      { counted: false, error: "Unable to reach view tracking service." },
      { status: 502, headers: NO_STORE_HEADERS },
    );
  }
}
