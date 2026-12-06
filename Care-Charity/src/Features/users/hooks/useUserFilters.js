import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { DEFAULT_LIMIT, SEARCH_DEBOUNCE_MS, TYPE_ORDER, USER_LIMITS } from "../constants";

const toPage = (v) => {
  const n = Number.parseInt(v ?? "", 10);
  return n > 0 ? n : 1;
};
const toLimit = (v) => {
  const n = Number.parseInt(v ?? "", 10);
  return USER_LIMITS.includes(n) ? n : DEFAULT_LIMIT;
};
const oneOf = (v, allowed, fallback) => (allowed.includes(v) ? v : fallback);


export default function useUserFilters() {
  const [params, setParams] = useSearchParams();
  const search = params.get("q")?.trim() ?? "";
  const type = oneOf(params.get("type"), TYPE_ORDER, "all");
  const status = oneOf(params.get("status"), ["1", "0"], "all");
  const trashed = oneOf(params.get("trashed"), ["with", "only"], "none");
  const page = toPage(params.get("page"));
  const limit = toLimit(params.get("limit"));

  const update = useCallback(
    (patch, { replace = false } = {}) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(patch)) {
            if (value == null) next.delete(key);
            else next.set(key, String(value));
          }
          return next;
        },
        { replace },
      );
    },
    [setParams],
  );

  
  const [text, setText] = useState(search);
  const [seenSearch, setSeenSearch] = useState(search);
  if (search !== seenSearch) {
    setSeenSearch(search);
    if (search !== text.trim()) setText(search);
  }

  const committed = useRef(search);
  const updateRef = useRef(update);
  useEffect(() => {
    committed.current = search;
    updateRef.current = update;
  });

  useEffect(() => {
    const q = text.trim();
    if (q === committed.current) return;
    const timer = setTimeout(() => {
      committed.current = q;
      updateRef.current({ q: q || null, page: null }, { replace: true });
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [text]);

  const clearSearch = useCallback(() => {
    setText("");
    committed.current = "";
    update({ q: null, page: null }, { replace: true });
  }, [update]);

  const setType = useCallback((v) => update({ type: v === "all" ? null : v, page: null }), [update]);
  const setStatus = useCallback((v) => update({ status: v === "all" ? null : v, page: null }), [update]);
  const setTrashed = useCallback((v) => update({ trashed: v === "none" ? null : v, page: null }), [update]);
  const setLimit = useCallback((n) => update({ limit: n === DEFAULT_LIMIT ? null : n, page: null }), [update]);
  const setPage = useCallback((p, options) => update({ page: p > 1 ? p : null }, options), [update]);

  const reset = useCallback(() => {
    setText("");
    committed.current = "";
    update({ q: null, type: null, status: null, trashed: null, limit: null, page: null });
  }, [update]);

  const query = useMemo(
    () => ({ search, type, status, trashed, page, limit }),
    [search, type, status, trashed, page, limit],
  );

  return {
    query,
    text,
    setText,
    search,
    type,
    status,
    trashed,
    page,
    limit,
    pending: text.trim() !== search,
    active: Boolean(
      text.trim() || search || type !== "all" || status !== "all" || trashed !== "none" || limit !== DEFAULT_LIMIT,
    ),
    reset,
    clearSearch,
    setType,
    setStatus,
    setTrashed,
    setLimit,
    setPage,
  };
}
