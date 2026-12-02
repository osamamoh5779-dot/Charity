import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { EXPORTERS, flattenColumns } from "@/utils/exportTable";

const NOTICE_MS = 2500;

export default function useTableExport({ filename, title, columns, load }) {
  const [notice, setNotice] = useState("");

  const mutation = useMutation({
    mutationFn: async (action) => {
      const cells = flattenColumns(columns);
      const rows = await load();
      const header = cells.map((c) => c.header);
      const body = rows.map((row) => cells.map((c) => c.value(row)));
      await EXPORTERS[action]({ filename, title, header, body });
      return { action, count: rows.length };
    },
    onSuccess: ({ action, count }) => {
      if (action === "copy") setNotice(`Copied ${count.toLocaleString("en-US")} ${count === 1 ? "row" : "rows"}`);
    },
  });

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  return {
    run: mutation.mutate,
    pending: mutation.isPending,
    error: mutation.isError ? "Export failed" : "",
    notice,
  };
}
