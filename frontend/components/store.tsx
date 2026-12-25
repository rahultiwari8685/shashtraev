"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  useCallback,
  type ReactNode,
} from "react";
import type { Car } from "@/lib/data";
import {
  fetchAll,
  type PublishedCar,
  type Taxonomy,
  type Article,
} from "@/lib/api";

type Resource = "vehicles" | "brands" | "categories" | "blog";
type Store = {
  inventory: Car[];
  publishedInventory: PublishedCar[];
  brands: Taxonomy[];
  categories: Taxonomy[];
  articles: Article[];
  loading: boolean;
  errors: Partial<Record<Resource, string>>;
  refresh: () => void;
  saved: string[];
  compare: string[];
  toggleSaved: (id: string) => void;
  toggleCompare: (id: string) => void;
  addCar: (car: Car) => void;
  removeCar: (id: string) => void;
};
const Context = createContext<Store | null>(null);
const toggle = (values: string[], id: string) =>
  values.includes(id) ? values.filter((x) => x !== id) : [...values, id];
function readArray<T>(key: string): T[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [publishedInventory, setInventory] = useState<PublishedCar[]>([]);
  const [brands, setBrands] = useState<Taxonomy[]>([]);
  const [categories, setCategories] = useState<Taxonomy[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<Store["errors"]>({});
  const [saved, setSaved] = useState<string[]>([]);
  const [compare, setCompare] = useState<string[]>([]);
  const [custom, setCustom] = useState<Car[]>([]);
  const [ready, setReady] = useState(false);
  const request = useRef<AbortController | null>(null);
  const lastRequest = useRef(0);

  const refresh = useCallback(async () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    lastRequest.current = Date.now();
    setLoading(true);
    const timeout = setTimeout(() => controller.abort(), 30000);
    const [v, b, c, a] = await Promise.allSettled([
      fetchAll<PublishedCar>("vehicles", controller.signal),
      fetchAll<Taxonomy>("brands", controller.signal),
      fetchAll<Taxonomy>("categories", controller.signal),
      fetchAll<Article>("blog", controller.signal),
    ]);
    clearTimeout(timeout);
    if (request.current !== controller) return;
    const next: Store["errors"] = {};
    if (v.status === "fulfilled") setInventory(v.value);
    else next.vehicles = "Unable to load vehicles.";
    if (b.status === "fulfilled") setBrands(b.value);
    else next.brands = "Unable to load brands.";
    if (c.status === "fulfilled") setCategories(c.value);
    else next.categories = "Unable to load categories.";
    if (a.status === "fulfilled") setArticles(a.value);
    else next.blog = "Unable to load articles.";
    setErrors(next);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
    const onFocus = () => {
      if (Date.now() - lastRequest.current > 30000) void refresh();
    };
    window.addEventListener("focus", onFocus);
    return () => {
      window.removeEventListener("focus", onFocus);
      const active = request.current;
      request.current = null;
      active?.abort();
    };
  }, [refresh]);

  useEffect(() => {
    setSaved(readArray<string>("ad-saved"));
    setCompare(readArray<string>("ad-compare").slice(0, 3));
    setCustom(readArray<Car>("ad-custom"));
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem("ad-saved", JSON.stringify(saved));
      localStorage.setItem("ad-compare", JSON.stringify(compare));
      localStorage.setItem("ad-custom", JSON.stringify(custom));
    } catch {
      /* Browser storage may be unavailable. */
    }
  }, [ready, saved, compare, custom]);

  return (
    <Context.Provider
      value={{
        inventory: [...custom, ...publishedInventory],
        publishedInventory,
        brands,
        categories,
        articles,
        loading,
        errors,
        refresh,
        saved,
        compare,
        toggleSaved: (id) => setSaved((v) => toggle(v, id)),
        toggleCompare: (id) =>
          setCompare((v) =>
            v.includes(id)
              ? v.filter((x) => x !== id)
              : v.length < 3
                ? [...v, id]
                : v,
          ),
        addCar: (car) => setCustom((v) => [car, ...v]),
        removeCar: (id) => {
          setCustom((v) => v.filter((c) => c.id !== id));
          setSaved((v) => v.filter((x) => x !== id));
          setCompare((v) => v.filter((x) => x !== id));
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useStore() {
  const value = useContext(Context);
  if (!value) throw new Error("Missing store");
  return value;
}
