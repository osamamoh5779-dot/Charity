export const CASE_LIMITS = [10, 25, 50];
export const DEFAULT_LIMIT = 10;
export const SEARCH_DEBOUNCE_MS = 350;

export const STATUS_META = {
  pending: { label: "Under review", variant: "warning" },
  active: { label: "Active", variant: "info" },
  completed: { label: "Completed", variant: "success" },
  rejected: { label: "Rejected", variant: "danger" },
};

export const PRIORITY_META = {
  urgent: { label: "Urgent", variant: "danger" },
  high: { label: "High", variant: "warning" },
  normal: { label: "Normal", variant: "neutral" },
};

export const CATEGORY_LABELS = {
  medical: "Medical",
  education: "Education",
  food: "Food",
  housing: "Housing",
  orphans: "Orphans",
};

export const TYPE_LABELS = { one_time: "One time", recurring: "Recurring" };

export const toOptions = (map) =>
  Object.entries(map).map(([value, item]) => ({ value, label: item.label ?? item }));

export const STATUS_TABS = [{ value: "all", label: "All" }, ...toOptions(STATUS_META)];
