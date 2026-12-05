import { NextRequest, NextResponse } from "next/server";
import { laravelFetch } from "@/lib/server/laravel";
import { getAuthToken, clearAuthCookie } from "@/lib/auth/session";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0, must-revalidate",
};

function resolveBearerToken(request: NextRequest, cookieToken: string | null): string | null {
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

export async function proxyCommunityRequest(
  request: NextRequest,
  backendPath: string,
  options?: { requireAuth?: boolean; includeSearch?: boolean },
): Promise<NextResponse> {
  const cookieToken = await getAuthToken();
  const token = resolveBearerToken(request, cookieToken);
  const incomingCookie = request.headers.get("cookie");

  if (options?.requireAuth && !token && !incomingCookie) {
    return NextResponse.json(
      {
        success: false,
        message: "এই কাজটি করতে অনুগ্রহ করে লগইন করুন।",
      },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  const contentType = request.headers.get("content-type") || "";
  const isFormData = contentType.includes("multipart/form-data");

  let body: BodyInit | undefined;
  if (!["GET", "HEAD"].includes(request.method)) {
    if (isFormData) {
      body = await request.formData().catch(() => undefined);
    } else {
      const rawText = await request.text().catch(() => "");
      body = rawText.length > 0 ? rawText : undefined;
    }
  }

  const targetPath = options?.includeSearch
    ? `${backendPath}${request.nextUrl.search}`
    : backendPath;

  const extraHeaders: Record<string, string> = {};
  if (incomingCookie && incomingCookie.trim().length > 0) {
    extraHeaders["Cookie"] = incomingCookie;
  }

  let laravelRes: Response;
  try {
    laravelRes = await laravelFetch(targetPath, {
      method: request.method,
      token,
      headers: extraHeaders,
      body,
      timeoutMs: 12000,
    });
  } catch (error) {
    console.warn("Community API proxy network error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "সার্ভারের সাথে সংযোগ করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।",
      },
      { status: 502, headers: NO_STORE_HEADERS },
    );
  }

  if (laravelRes.status === 204) {
    return new NextResponse(null, { status: 204, headers: NO_STORE_HEADERS });
  }

  const resContentType = laravelRes.headers.get("content-type") || "";
  const isJson = resContentType.includes("application/json");
  const data = isJson
    ? await laravelRes.json().catch(() => null)
    : await laravelRes.text().catch(() => "");

  const response = isJson
    ? NextResponse.json(
        data ?? { success: laravelRes.ok },
        { status: laravelRes.status, headers: NO_STORE_HEADERS },
      )
    : NextResponse.json(
        {
          success: laravelRes.ok,
          message: laravelRes.ok
            ? "অনুরোধটি সম্পন্ন হয়েছে।"
            : `সার্ভার থেকে অপ্রত্যাশিত ত্রুটি এসেছে (HTTP ${laravelRes.status})।`,
        },
        { status: laravelRes.status, headers: NO_STORE_HEADERS },
      );

  if (laravelRes.status === 401 && cookieToken) {
    clearAuthCookie(response);
  }

  return response;
}
