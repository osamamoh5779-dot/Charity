import { tr } from "@/i18n";
import { HandHeart, ShieldCheck, UserCheck, Users } from "lucide-react";

export default function UsersStats({ stats, loading }) {
  const items = [
    { label: "Total Users", value: stats?.total, Icon: Users },
    { label: "Active Users", value: stats?.active, Icon: UserCheck },
    { label: "Administrators", value: stats?.admins, Icon: ShieldCheck },
    { label: "Volunteers", value: stats?.volunteers, Icon: HandHeart },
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
            <div className="mt-3 h-9 w-20 animate-pulse rounded bg-border" role="status">
              <span className="sr-only">{tr("Loading")}</span>
            </div>
          ) : (
            <h2 className="mt-3 text-3xl font-bold text-ink tnum">
              {value == null ? "—" : value.toLocaleString("en-US")}
            </h2>
          )}
        </div>
      ))}
    </div>
  );
}
