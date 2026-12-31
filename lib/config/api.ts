const DEFAULT_API_ORIGIN = "https://admin.totthobox.com";

function normalizeOrigin(raw: string): string {
  return raw.trim().replace(/\/+$/, "").replace(/\/api$/i, "");
}

/**
 * Single source of truth for backend API base URLs.
 * Keeps existing env variable names compatible without modifying `.env`.
 */
export const API_BASE_URL = normalizeOrigin(
  process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.LARAVEL_API_URL ||
    DEFAULT_API_ORIGIN,
);

/** Backend API base URL with trailing `/api`. */
export const API_URL = `${API_BASE_URL}/api`;
