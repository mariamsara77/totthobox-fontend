import type { Creator, CreatorType } from "@/types/creator";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://admin.totthobox.com"
).replace(/\/+$/, "");

interface CreatorsResponse {
  data?: Creator[];
}

async function fetchCreatorsFromApi(path: string): Promise<Creator[]> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch creators: ${res.status}`);
  }

  const json = (await res.json()) as CreatorsResponse;
  return Array.isArray(json?.data) ? json.data : [];
}

export async function getCreators(type: CreatorType): Promise<Creator[]> {
  return fetchCreatorsFromApi(`/api/creators/${encodeURIComponent(type)}`);
}

export async function getItemCreators(
  type: CreatorType,
  id: number,
): Promise<Creator[]> {
  return fetchCreatorsFromApi(
    `/api/creators/${encodeURIComponent(type)}/${encodeURIComponent(String(id))}`,
  );
}

export async function getItemCreatorsServer(
  type: CreatorType,
  id?: number | null,
): Promise<Creator[]> {
  if (!id || typeof id !== "number" || Number.isNaN(id)) {
    return [];
  }

  try {
    const res = await fetch(
      `${API_BASE}/api/creators/${encodeURIComponent(type)}/${encodeURIComponent(String(id))}`,
      {
        headers: { Accept: "application/json" },
        next: { revalidate: 3600 },
      },
    );

    if (!res.ok) {
      return [];
    }

    const json = (await res.json()) as CreatorsResponse;
    return Array.isArray(json?.data) ? json.data : [];
  } catch {
    return [];
  }
}
