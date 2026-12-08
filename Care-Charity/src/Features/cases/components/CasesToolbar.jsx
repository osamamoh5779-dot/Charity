import { tr } from "@/i18n";
import { RotateCcw } from "lucide-react";
import Button from "@/Components/ui/Button";
import SearchInput from "@/Components/ui/SearchInput";
import Select from "@/Components/ui/Select";
import { CASE_LIMITS, CATEGORY_LABELS, PRIORITY_META, toOptions } from "../constants";

function Filter({ label, allLabel, value, options, onChange }) {
  return (
    <Select aria-label={label} wrapperClassName="w-full sm:w-44" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="all">{allLabel}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {tr(o.label)}
        </option>
      ))}
    </Select>
  );
}

export default function CasesToolbar({ filters }) {
  const { text, setText, set, category, priority, limit, active, reset } = filters;

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-md">
      <SearchInput
        className="min-w-[240px] flex-1"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onClear={() => setText("")}
        placeholder={tr("Search by title, code or city...")}
      />
      <Filter
        label={tr("Filter by category")}
        allLabel={tr("All categories")}
        value={category}
        options={toOptions(CATEGORY_LABELS)}
        onChange={(v) => set("category", v)}
      />
      <Filter
        label={tr("Filter by priority")}
        allLabel={tr("All priorities")}
        value={priority}
        options={toOptions(PRIORITY_META)}
        onChange={(v) => set("priority", v)}
      />
      <Select aria-label={tr("Cases per page")} wrapperClassName="w-full sm:w-36" value={limit} onChange={(e) => set("limit", Number(e.target.value))}>
        {CASE_LIMITS.map((n) => (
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
