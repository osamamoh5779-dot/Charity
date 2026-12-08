import { tr } from "@/i18n";
import { useEffect, useRef } from "react";
import { RotateCcw } from "lucide-react";
import Button from "@/Components/ui/Button";
import SearchInput from "@/Components/ui/SearchInput";
import Select from "@/Components/ui/Select";
import { STATUS_FILTERS, TRASHED_FILTERS, TYPE_FILTERS, USER_LIMITS } from "../constants";

const SHORTCUT = typeof navigator !== "undefined" && /Mac/i.test(navigator.userAgent) ? "⌘K" : "Ctrl K";

export default function UsersToolbar({ filters }) {
  const { text, setText, clearSearch, type, setType, status, setStatus, trashed, setTrashed, limit, setLimit, active, reset } =
    filters;
  const searchRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key?.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-md">
      <SearchInput
        ref={searchRef}
        className="min-w-[260px] flex-1"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onClear={clearSearch}
        placeholder={tr("Search by name, email or phone...")}
        shortcut={SHORTCUT}
      />

      <Select aria-label={tr("Filter by type")} wrapperClassName="w-full sm:w-40" value={type} onChange={(e) => setType(e.target.value)}>
        {TYPE_FILTERS.map((o) => (
          <option key={o.value} value={o.value}>
            {tr(o.label)}
          </option>
        ))}
      </Select>

      <Select aria-label={tr("Filter by status")} wrapperClassName="w-full sm:w-40" value={status} onChange={(e) => setStatus(e.target.value)}>
        {STATUS_FILTERS.map((o) => (
          <option key={o.value} value={o.value}>
            {tr(o.label)}
          </option>
        ))}
      </Select>

      <Select aria-label={tr("Deleted users")} wrapperClassName="w-full sm:w-44" value={trashed} onChange={(e) => setTrashed(e.target.value)}>
        {TRASHED_FILTERS.map((o) => (
          <option key={o.value} value={o.value}>
            {tr(o.label)}
          </option>
        ))}
      </Select>

      <Select aria-label={tr("Users per page")} wrapperClassName="w-full sm:w-36" value={limit} onChange={(e) => setLimit(Number(e.target.value))}>
        {USER_LIMITS.map((n) => (
          <option key={n} value={n}>
            {n}{" "}{tr("per page")}
          </option>
        ))}
      </Select>

      {active && (
        <Button variant="secondary" leftIcon={<RotateCcw className="h-4 w-4" />} onClick={reset}>
          {tr("Reset")}
        </Button>
      )}
    </div>
  );
}
