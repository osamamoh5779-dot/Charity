import { tr } from "@/i18n";
import { Banknote, Clock, FolderOpen, HeartHandshake } from "lucide-react";
import { money } from "../columns";

export default function CasesStats({ stats, loading }) {
  const number = (n) => (n == null ? "—" : n.toLocaleString("en-US"));
  const items = [
    { label: "Total cases", value: number(stats?.total), Icon: FolderOpen },
    { label: "Active", value: number(stats?.active), Icon: HeartHandshake },
    { label: "Under review", value: number(stats?.pending), Icon: Clock },
    { label: "Collected", value: stats?.collected == null ? "—" : money(stats.collected), Icon: Banknote },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map(({ label, value, Icon }) => (
        <div key={label} className="rounded-xl border border-border bg-card p-5">
          <div className="flex justify-between text-sm text-ink-secondary">
            {tr(label)}
            <Icon aria-hidden="true" className="h-5 w-5 text-primary" />
          </div>
          {loading ? (
            <div className="mt-3 h-8 w-24 animate-pulse rounded bg-border" />
          ) : (
            <p className="m-0 mt-3 text-2xl font-bold text-ink tnum">{value}</p>
          )}
        </div>
      ))}
    </div>
  );
}
