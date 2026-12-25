export type EditorOwnerType = "community_post";

export interface EditorMediaItem {
  media_id: number;
  url: string;
  file_name: string;
  title: string;
  alt: string;
  width?: number;
  height?: number;
  size?: number;
}

export interface DeleteEditorImageResult {
  deleted: boolean;
}

export class EditorImageApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "EditorImageApiError";
    this.status = status;
  }
}

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const MAX_EDITOR_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB

export function validateEditorImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return "শুধুমাত্র JPG, PNG অথবা WebP ছবি আপলোড করা যাবে।";
  }
  if (file.size > MAX_EDITOR_IMAGE_BYTES) {
    return "ছবির আকার সর্বোচ্চ ৮ মেগাবাইট (MB) হতে পারবে।";
  }
  return null;
}

function defaultStatusMessage(status: number, fallback: string): string {
  switch (status) {
    case 401:
      return "অনুগ্রহ করে আবার লগইন করুন।";
    case 403:
      return "এই পোস্টের মিডিয়া পরিবর্তন করার অনুমতি আপনার নেই।";
    case 404:
      return "সংশ্লিষ্ট ছবি বা রেকর্ড খুঁজে পাওয়া যায়নি।";
    case 409:
      return "ছবিটি অন্য কোথাও ব্যবহৃত হচ্ছে বা সংরক্ষিত আছে।";
    default:
      return fallback;
  }
}

async function parseApiError(res: Response, fallback: string): Promise<EditorImageApiError> {
  let message = defaultStatusMessage(res.status, fallback);
  try {
    const data = (await res.json()) as {
      message?: string;
      errors?: Record<string, string[]>;
    };
    if (data?.message && typeof data.message === "string") {
      message = data.message;
    } else if (data?.errors) {
      const firstKey = Object.keys(data.errors)[0];
      if (firstKey && Array.isArray(data.errors[firstKey]) && data.errors[firstKey][0]) {
        message = data.errors[firstKey][0];
      }
    }
  } catch {
    // Ignore non-JSON error body
  }
  return new EditorImageApiError(message, res.status);
}

function normalizeMediaItem(raw: unknown): EditorMediaItem {
  const record = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const data =
    record.data && typeof record.data === "object" && !Array.isArray(record.data)
      ? (record.data as Record<string, unknown>)
      : record;

  const rawId = data.media_id ?? data.id ?? 0;
  const mediaId = typeof rawId === "number" ? rawId : Number(rawId) || 0;
  const url = typeof data.url === "string" ? data.url : "";
  const fileName =
    typeof data.file_name === "string"
      ? data.file_name
      : typeof data.name === "string"
        ? data.name
        : "";
  const title = typeof data.title === "string" ? data.title : "";
  const alt = typeof data.alt === "string" ? data.alt : "";

  return {
    media_id: mediaId,
    url,
    file_name: fileName,
    title,
    alt,
    width: typeof data.width === "number" ? data.width : undefined,
    height: typeof data.height === "number" ? data.height : undefined,
    size: typeof data.size === "number" ? data.size : undefined,
  };
}

export async function fetchEditorMediaLibrary(params: {
  ownerType: EditorOwnerType;
  ownerId: number;
}): Promise<EditorMediaItem[]> {
  const query = new URLSearchParams({
    owner_type: params.ownerType,
    owner_id: String(params.ownerId),
  });

  const res = await fetch(`/api/editor/images?${query.toString()}`, {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    throw await parseApiError(res, "মিডিয়া লাইব্রেরি লোড করা যায়নি।");
  }

  const json = (await res.json()) as unknown;
  let list: unknown[] = [];
  if (Array.isArray(json)) {
    list = json;
  } else if (json && typeof json === "object") {
    const obj = json as Record<string, unknown>;
    if (Array.isArray(obj.data)) {
      list = obj.data;
    } else if (Array.isArray(obj.images)) {
      list = obj.images;
    } else if (Array.isArray(obj.media)) {
      list = obj.media;
    }
  }

  return list.map(normalizeMediaItem).filter((item) => Boolean(item.url));
}

export async function uploadEditorImage(params: {
  file: File;
  ownerType: EditorOwnerType;
  ownerId: number;
  title?: string;
}): Promise<EditorMediaItem> {
  const validationError = validateEditorImageFile(params.file);
  if (validationError) {
    throw new EditorImageApiError(validationError, 422);
  }

  const formData = new FormData();
  formData.append("image", params.file);
  formData.append("owner_type", params.ownerType);
  formData.append("owner_id", String(params.ownerId));
  if (params.title && params.title.trim()) {
    formData.append("title", params.title.trim());
  }

  const res = await fetch("/api/editor/images", {
    method: "POST",
    headers: { Accept: "application/json" },
    body: formData,
  });

  if (!res.ok) {
    throw await parseApiError(res, "ছবি আপলোড করা যায়নি।");
  }

  const json = await res.json();
  return normalizeMediaItem(json);
}

export async function updateEditorImageMetadata(params: {
  ownerType: EditorOwnerType;
  ownerId: number;
  mediaId: number;
  title: string;
  alt: string;
}): Promise<EditorMediaItem> {
  const res = await fetch("/api/editor/images/metadata", {
    method: "PATCH",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      owner_type: params.ownerType,
      owner_id: params.ownerId,
      media_id: params.mediaId,
      title: params.title.trim(),
      alt: params.alt.trim(),
    }),
  });

  if (!res.ok) {
    throw await parseApiError(res, "ছবির SEO মেটাডাটা আপডেট করা যায়নি।");
  }

  const json = await res.json();
  return normalizeMediaItem(json);
}

export async function renameEditorImage(params: {
  ownerType: EditorOwnerType;
  ownerId: number;
  mediaId: number;
  fileName: string;
}): Promise<EditorMediaItem> {
  const trimmedName = params.fileName.trim();
  if (!trimmedName) {
    throw new EditorImageApiError("ছবির নতুন ফাইলনাম লিখুন।", 422);
  }

  const res = await fetch("/api/editor/images/rename", {
    method: "PATCH",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      owner_type: params.ownerType,
      owner_id: params.ownerId,
      media_id: params.mediaId,
      file_name: trimmedName,
    }),
  });

  if (!res.ok) {
    throw await parseApiError(res, "ছবির নাম পরিবর্তন করা যায়নি।");
  }

  const json = await res.json();
  return normalizeMediaItem(json);
}

export async function deleteEditorImage(params: {
  ownerType: EditorOwnerType;
  ownerId: number;
  mediaId: number;
}): Promise<DeleteEditorImageResult> {
  const res = await fetch("/api/editor/images", {
    method: "DELETE",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      owner_type: params.ownerType,
      owner_id: params.ownerId,
      media_id: params.mediaId,
    }),
  });

  if (!res.ok) {
    throw await parseApiError(res, "ছবিটি মিডিয়া লাইব্রেরি থেকে মুছে ফেলা যায়নি।");
  }

  return (await res.json()) as DeleteEditorImageResult;
}
