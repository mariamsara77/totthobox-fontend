import { CACHE_TTL } from "../cache-config";
import { API_BASE_URL, API_URL } from "../config/api";

export { API_BASE_URL, API_URL };

export class ApiFetchError extends Error {
  status?: number;
  url: string;

  constructor(message: string, url: string, status?: number) {
    super(message);
    this.name = "ApiFetchError";
    this.status = status;
    this.url = url;
  }
}

export interface FetcherOptions extends RequestInit {
  revalidate?: number | false;
  tags?: string[];
  params?: Record<string, string | number | boolean | undefined>;
  retries?: number;
  timeoutMs?: number;
}

const DEFAULT_RETRIES = 2;
const DEFAULT_TIMEOUT_MS = 10000;

function isRetryableStatus(status: number): boolean {
  return status === 429 || (status >= 500 && status <= 599);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildUrl(
  endpoint: string,
  params?: Record<string, string | number | boolean | undefined>,
): string {
  let url = endpoint.startsWith("http")
    ? endpoint
    : `${API_BASE_URL}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null) {
        searchParams.append(key, String(val));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += (url.includes("?") ? "&" : "?") + queryString;
    }
  }

  return url;
}

/**
 * Standardized server-side fetcher with Next.js ISR and cache tagging.
 * - Returns `null` ONLY on true HTTP 404.
 * - Retries up to 2 times on HTTP 5xx, 429, timeout, or transient network error, then throws.
 * - Throws immediately on other non-2xx errors so callers don't mistake outages for 404/noindex.
 */
export async function fetchApi<T = any>(
  endpoint: string,
  options: FetcherOptions = {},
): Promise<T | null> {
  const {
    revalidate = CACHE_TTL.STATIC_CONTENT,
    tags = [],
    params,
    headers,
    retries = DEFAULT_RETRIES,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    signal: callerSignal,
    ...rest
  } = options;

  const url = buildUrl(endpoint, params);
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const onCallerAbort = () => controller.abort();

    if (callerSignal) {
      if (callerSignal.aborted) {
        clearTimeout(timer);
        throw new ApiFetchError(`Request aborted for: ${url}`, url);
      }
      callerSignal.addEventListener("abort", onCallerAbort, { once: true });
    }

    try {
      const res = await fetch(url, {
        ...rest,
        signal: controller.signal,
        headers: {
          Accept: "application/json",
          ...headers,
        },
        next: {
          revalidate: revalidate === false ? false : revalidate,
          ...(tags.length > 0 ? { tags } : {}),
        },
      });

      if (res.status === 404) {
        return null;
      }

      if (!res.ok) {
        const error = new ApiFetchError(
          `[fetchApi] HTTP ${res.status} when fetching: ${url}`,
          url,
          res.status,
        );

        if (isRetryableStatus(res.status) && attempt < retries) {
          lastError = error;
          await sleep(300 * (attempt + 1));
          continue;
        }

        if (process.env.NODE_ENV === "development") {
          console.warn(error.message);
        }
        throw error;
      }

      return (await res.json()) as T;
    } catch (err) {
      if (err instanceof ApiFetchError && err.status !== undefined && !isRetryableStatus(err.status)) {
        throw err;
      }

      lastError = err;
      const isTimeout = err instanceof Error && err.name === "AbortError";
      const shouldRetry = attempt < retries && !callerSignal?.aborted;

      if (shouldRetry) {
        await sleep(300 * (attempt + 1));
        continue;
      }

      const finalError =
        err instanceof ApiFetchError
          ? err
          : new ApiFetchError(
              isTimeout
                ? `[fetchApi] Timeout after ${timeoutMs}ms for: ${url}`
                : `[fetchApi] Network error for: ${url}`,
              url,
            );

      if (process.env.NODE_ENV === "development") {
        console.error(finalError.message, err);
      }
      throw finalError;
    } finally {
      clearTimeout(timer);
      callerSignal?.removeEventListener("abort", onCallerAbort);
    }
  }

  throw lastError instanceof ApiFetchError
    ? lastError
    : new ApiFetchError(`[fetchApi] Failed after retries for: ${url}`, url);
}
