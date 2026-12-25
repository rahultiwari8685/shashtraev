import type { Car } from "./data";

export type PublishedCar = Car & { featured?: boolean; description?: string };
export type Taxonomy = { name: string; slug: string };
export type Article = {
  id: string;
  title: string;
  text: string;
  photo?: string;
};

const API = (process.env.NEXT_PUBLIC_API_URL || "/api").replace(/\/+$/, "");

type Page<T> = {
  success: boolean;
  data: T[];
  pagination: { page: number; pages: number; total: number };
};

export async function fetchAll<T>(
  path: string,
  signal: AbortSignal,
): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; page <= 100; page++) {
    const response = await fetch(`${API}/${path}?page=${page}&limit=100`, {
      cache: "no-store",
      signal,
    });
    if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
    const result: Page<T> = await response.json();
    if (
      !result.success ||
      !Array.isArray(result.data) ||
      !Number.isInteger(result.pagination?.pages) ||
      result.pagination.pages < 0
    ) {
      throw new Error(`${path}: invalid API response`);
    }
    items.push(...result.data);
    if (page >= result.pagination.pages) return items;
  }
  throw new Error(
    `${path}: catalog exceeds the current client pagination limit`,
  );
}
