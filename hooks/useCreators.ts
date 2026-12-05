"use client";

import useSWR from "swr";
import { getCreators, getItemCreators } from "@/lib/api/creators";
import type { Creator, CreatorType } from "@/types/creator";

type CreatorKey = readonly ["creators", CreatorType, number | "all"];

interface UseCreatorsOptions {
  enabled?: boolean;
}

export function useCreators(
  type: CreatorType,
  id?: number,
  options?: UseCreatorsOptions,
) {
  const enabled = options?.enabled ?? true;
  const hasValidId = id === undefined || (typeof id === "number" && !Number.isNaN(id));

  const key: CreatorKey | null =
    enabled && hasValidId
      ? (["creators", type, id ?? "all"] as const)
      : null;

  const { data, error, isLoading } = useSWR<Creator[], Error>(
    key,
    ([, creatorType, targetId]: CreatorKey) =>
      targetId === "all"
        ? getCreators(creatorType)
        : getItemCreators(creatorType, targetId),
    {
      dedupingInterval: 3600 * 1000,
      revalidateOnFocus: false,
      shouldRetryOnError: false,
    },
  );

  return {
    creators: data,
    isLoading,
    error,
  };
}
