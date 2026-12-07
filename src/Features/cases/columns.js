import { tr, locale } from "@/i18n";
import { CATEGORY_LABELS, PRIORITY_META, STATUS_META, TYPE_LABELS } from "./constants";

export const money = (n) => `${Number(n || 0).toLocaleString("en-US")} ${tr("EGP")}`;

export const percent = (c) => (c.target > 0 ? Math.min(100, Math.round((c.raised / c.target) * 100)) : 0);

export const formatDate = (iso) => {
  const d = new Date(iso ?? "");
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString(locale(), { day: "2-digit", month: "short", year: "numeric" });
};

export const CASE_COLUMNS = [
  {
    key: "case",
    header: "Case",
    fixed: true,
    export: [
      { header: "Code", value: (c) => c.code },
      { header: "Title", value: (c) => c.title },
    ],
  },
  { key: "category", header: "Category", value: (c) => tr(CATEGORY_LABELS[c.category] ?? c.category) },
  { key: "type", header: "Type", value: (c) => tr(TYPE_LABELS[c.type] ?? c.type) },
  { key: "priority", header: "Priority", value: (c) => tr(PRIORITY_META[c.priority]?.label ?? c.priority) },
  {
    key: "funding",
    header: "Funding",
    export: [
      { header: "Raised", value: (c) => c.raised },
      { header: "Target", value: (c) => c.target },
    ],
  },
  { key: "status", header: "Status", value: (c) => tr(STATUS_META[c.status]?.label ?? c.status) },
  { key: "created", header: "Created", value: (c) => formatDate(c.createdAt) },
];
