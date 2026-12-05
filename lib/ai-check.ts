// Next.js (App Router, TypeScript). .env.local e din:
// NEXT_PUBLIC_API_URL=https://<apnar-laravel-domain>/api

const API = (process.env.NEXT_PUBLIC_API_URL ?? '/api').replace(/\/$/, '');

export type Risk = 'high' | 'medium' | 'low' | 'unknown';

export interface LayerResult {
  key: string;
  label: string;
  score: number | null;
  notes: string[];
}

export interface CheckResult {
  score: number;
  verdict: 'ai' | 'mixed' | 'human';
  risk: Risk;
  risk_label: string;
  language: string;
  word_count: number;
  layers: LayerResult[];
  tips: string[];
  disclaimer: string;
}

export interface CheckInfo {
  min_words: number;
  max_chars: number;
  thresholds: { review: number; action: number };
}

export interface CreatorItem {
  type: string;
  type_label: string;
  id: string;
  title: string | null;
  score: number | null;
  risk: Risk;
  risk_label: string;
  verdict: string;
  is_pending: boolean;
  is_approved: boolean;
  word_count: number;
  scanned_at: string | null;
  message?: string;
  layers?: LayerResult[];
  tips?: string[];
  disclaimer?: string;
}

export interface CreatorSummary {
  total: number;
  high: number;
  medium: number;
  low: number;
  pending: number;
  avg: number;
}

export interface CreatorList {
  summary: CreatorSummary;
  data: CreatorItem[];
  meta: { current_page: number; last_page: number; total: number };
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init: RequestInit = {}, token?: string | null): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
    cache: 'no-store',
  });

  let body: any = null;
  try {
    body = await res.json();
  } catch {
    /* non-json */
  }

  if (!res.ok) {
    let msg = body?.message || body?.errors?.text?.[0] || 'কিছু একটা সমস্যা হয়েছে, আবার চেষ্টা করুন।';
    if (res.status === 429) msg = 'অনেক বেশি অনুরোধ হয়েছে, কিছুক্ষণ পর আবার চেষ্টা করুন।';
    throw new ApiError(msg, res.status);
  }

  return body as T;
}

export async function getCheckInfo(): Promise<CheckInfo> {
  const r = await request<{ data: CheckInfo }>('/v1/ai-check/info');
  return r.data;
}

export async function checkText(text: string): Promise<CheckResult> {
  const r = await request<{ data: CheckResult }>('/v1/ai-check', {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
  return r.data;
}

export function getMyRisk(
  token: string,
  opts: { page?: number; risk?: Risk | ''; perPage?: number; type?: string } = {},
): Promise<CreatorList> {
  const q = new URLSearchParams();
  if (opts.page) q.set('page', String(opts.page));
  if (opts.risk) q.set('risk', opts.risk);
  if (opts.perPage) q.set('per_page', String(opts.perPage));
  if (opts.type) q.set('type', opts.type);
  return request<CreatorList>(`/v1/creator/ai-risk?${q.toString()}`, {}, token);
}

export async function getItemRisk(token: string, type: string, id: string | number): Promise<CreatorItem> {
  const r = await request<{ data: CreatorItem }>(`/v1/creator/ai-risk/${type}/${id}`, {}, token);
  return r.data;
}

export async function rescanItem(token: string, type: string, id: string | number): Promise<string> {
  const r = await request<{ message: string }>(`/v1/creator/ai-risk/${type}/${id}/rescan`, { method: 'POST' }, token);
  return r.message;
}

export const riskStyle: Record<Risk, { text: string; bg: string; bar: string; stroke: string }> = {
  high: { text: 'text-red-700 dark:text-red-300', bg: 'bg-red-100 dark:bg-red-900/40', bar: 'bg-red-500', stroke: '#ef4444' },
  medium: { text: 'text-amber-700 dark:text-amber-300', bg: 'bg-amber-100 dark:bg-amber-900/40', bar: 'bg-amber-500', stroke: '#f59e0b' },
  low: { text: 'text-green-700 dark:text-green-300', bg: 'bg-green-100 dark:bg-green-900/40', bar: 'bg-green-500', stroke: '#22c55e' },
  unknown: { text: 'text-gray-600 dark:text-gray-300', bg: 'bg-gray-100 dark:bg-gray-800', bar: 'bg-gray-400', stroke: '#9ca3af' },
};

export function riskFromScore(score: number | null, t = { review: 50, action: 70 }): Risk {
  if (score === null) return 'unknown';
  if (score >= t.action) return 'high';
  if (score >= t.review) return 'medium';
  return 'low';
}