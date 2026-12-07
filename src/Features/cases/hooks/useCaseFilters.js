import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import {
  CASE_LIMITS,
  CATEGORY_LABELS,
  DEFAULT_LIMIT,
  PRIORITY_META,
  SEARCH_DEBOUNCE_MS,
  STATUS_META,
} from "../constants";

const oneOf = (v, allowed, fallback = "all") => (allowed.includes(v) ? v : fallback);

// الفلاتر محفوظة في الـ URL عشان الرابط يتشارك والـ back يشتغل
export default function useCaseFilters() {
  const [params, setParams] = useSearchParams();
  const search = params.get("q") ?? "";
  const status = oneOf(params.get("status"), Object.keys(STATUS_META));
  const category = oneOf(params.get("category"), Object.keys(CATEGORY_LABELS));
  const priority = oneOf(params.get("priority"), Object.keys(PRIORITY_META));
  const page = Math.max(1, Number.parseInt(params.get("page"), 10) || 1);
  const limit = oneOf(Number(params.get("limit")), CASE_LIMITS, DEFAULT_LIMIT);

  // أي تغيير في فلتر بيرجع لأول صفحة
  const set = useCallback(
    (key, value, { replace = false } = {}) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (!value || value === "all") next.delete(key);
          else next.set(key, String(value));
          if (key !== "page") next.delete("page");
          return next;
        },
        { replace },
      ),
    [setParams],
  );

  const [text, setText] = useState(search);
  // لو الـ URL اتغير من بره (back/forward) نحدث خانة البحث
  const [seen, setSeen] = useState(search);
  if (search !== seen) {
    setSeen(search);
    if (search !== text.trim()) setText(search);
  }

  useEffect(() => {
    const q = text.trim();
    if (q === search) return;
    const timer = setTimeout(() => set("q", q, { replace: true }), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [text, search, set]);

  const reset = useCallback(() => {
    setText("");
    setParams({});
  }, [setParams]);

  const query = useMemo(
    () => ({ search, status, category, priority, page, limit }),
    [search, status, category, priority, page, limit],
  );

  return {
    ...query,
    query,
    text,
    setText,
    set,
    reset,
    active: Boolean(text || status !== "all" || category !== "all" || priority !== "all"),
  };
}
