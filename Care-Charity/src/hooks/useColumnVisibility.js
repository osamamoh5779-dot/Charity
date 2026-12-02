import { useCallback, useMemo, useState } from "react";


export default function useColumnVisibility(columns) {
  const [hidden, setHidden] = useState(() => new Set());

  const toggle = useCallback((key) => {
    setHidden((prev) => {
      const next = new Set(prev);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  }, []);

  const visible = useMemo(() => columns.filter((c) => !hidden.has(c.key)), [columns, hidden]);
  const isVisible = useCallback((key) => !hidden.has(key), [hidden]);

  return { all: columns, visible, isVisible, toggle };
}
