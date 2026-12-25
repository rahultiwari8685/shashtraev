"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { defaults, type Content } from "@/lib/cms-types";
const Context = createContext<Content>(defaults);
export function CmsProvider({
  initial,
  children,
}: {
  initial: Content;
  children: ReactNode;
}) {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    setValue(initial);
  }, [initial]);
  useEffect(() => {
    let controller: AbortController | undefined;
    const refresh = () => {
      controller?.abort();
      controller = new AbortController();
      const signal = controller.signal;
      const base = (process.env.NEXT_PUBLIC_API_URL || "/api").replace(
        /\/$/,
        "",
      );
      fetch(base + "/cms", { cache: "no-store", signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          if (!signal.aborted && j?.success && j.data?.content?.settings)
            setValue(j.data.content);
        })
        .catch(() => {});
    };
    window.addEventListener("focus", refresh);
    return () => {
      controller?.abort();
      window.removeEventListener("focus", refresh);
    };
  }, []);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const useCms = () => useContext(Context);
