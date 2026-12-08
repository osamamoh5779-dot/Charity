import { tr } from "@/i18n";
import { memo, useMemo } from "react";
import { Eye, Monitor, Pencil, Smartphone, Trash2 } from "lucide-react";
import { cn } from "@/utils/cn";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import ProgressBar from "@/components/ui/ProgressBar";
import { FALLBACK_ROLE_STYLE, ROLE_STYLES } from "../constants";
import { moduleStatus, summarizeModules } from "../permissions";

 
const TONES = {
  purple: { glow: "bg-indigo-500/25", from: "from-indigo-500/15", icon: "from-indigo-500/35 to-indigo-500/5 text-indigo-300 shadow-indigo-500/25" },
  success: { glow: "bg-emerald-500/25", from: "from-emerald-500/15", icon: "from-emerald-500/35 to-emerald-500/5 text-emerald-300 shadow-emerald-500/25" },
  warning: { glow: "bg-amber-500/25", from: "from-amber-500/15", icon: "from-amber-500/35 to-amber-500/5 text-amber-300 shadow-amber-500/25" },
  neutral: { glow: "bg-primary/25", from: "from-primary/15", icon: "from-primary/35 to-primary/5 text-primary-light shadow-primary/25" },
};

function ModuleSummary({ label, granted, total }) {
  const none = granted === 0;
  return (
    <span className="rounded-lg border border-border bg-sidebar px-2.5 py-1 text-xs text-ink-secondary">
      <strong className={cn("font-semibold", none ? "text-ink-muted" : "text-primary-light")}>{label}:</strong>{" "}
      <span className={none ? "text-ink-muted" : undefined}>{moduleStatus(granted, total)}</span>
    </span>
  );
}

 
function RoleCard({ role, modules, flags, isVisible, onShow, onEdit, onDelete }) {
  const style = ROLE_STYLES[role.key] ?? FALLBACK_ROLE_STYLE;
  const Icon = style.icon;
  const tone = TONES[style.variant] ?? TONES.neutral;
  const Channel = style.channel?.icon;

  const { perModule, total, granted } = useMemo(() => summarizeModules(modules, role.permissions), [modules, role.permissions]);
  const percent = total ? Math.round((granted / total) * 100) : 0;
  const showModules = isVisible("modules") && perModule.length > 0;

  return (
    <article
      className={cn(
        "group relative isolate overflow-hidden rounded-2xl border border-border bg-linear-to-br via-card to-card p-6 shadow-xl transition duration-300 hover:border-border-light",
        tone.from,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -end-16 -top-20 -z-10 h-48 w-48 rounded-full blur-3xl opacity-40 transition-opacity duration-300 group-hover:opacity-70",
          tone.glow,
        )}
      />
      <div className="relative flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex items-start gap-3.5 sm:items-center">
          {isVisible("role") && (
            <span
              aria-hidden="true"
              className={cn(
                "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-linear-to-br shadow-lg",
                tone.icon,
              )}
            >
              <Icon className="h-6 w-6" />
            </span>
          )}

          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              {isVisible("role") && <h3 className="m-0 text-xl font-bold tracking-tight text-ink">{role.name}</h3>}
              {isVisible("users") && (
                <Badge size="sm" className="font-semibold">
                  {tr("Users: {count}", { count: role.users_count.toLocaleString("en-US") })}
                </Badge>
              )}
            </div>
            {isVisible("description") && <p className="m-0 mt-1 text-[13px] text-ink-secondary">{role.description}</p>}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {isVisible("web") && role.surfaces?.web && (
                <Badge size="xs" variant="info" icon={Monitor}>
                  {tr("Web dashboard")}
                </Badge>
              )}
              {isVisible("mobile") && role.surfaces?.mobile && (
                <Badge size="xs" variant="info" icon={Smartphone}>
                  {tr("Mobile app")}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {isVisible("permissions") && (
          <div aria-hidden="true" className="flex flex-col gap-1.5 lg:w-64">
            <div className="flex items-center justify-between text-[13px] font-medium">
              <span className="rounded-full border border-border bg-sidebar px-2.5 py-0.5 text-ink-secondary">
                <strong className="font-semibold text-primary-light tnum">{granted}</strong>{" "}{tr("of")}{" "}{total}{" "}{tr("permissions enabled")}
              </span>
              <span className="text-xs font-semibold text-primary-light tnum">{percent}%</span>
            </div>
            <ProgressBar value={granted} max={total} size="sm" />
          </div>
        )}

        <div className="flex items-center gap-2 self-end lg:self-center">
          {onShow && (
            <Button variant="secondary" leftIcon={<Eye className="h-4 w-4" />} onClick={() => onShow(role)}>
              {tr("Show")}
            </Button>
          )}
          {flags.is_update && (
            <Button variant="secondary" leftIcon={<Pencil className="h-4 w-4" />} onClick={() => onEdit(role)}>
              {tr("Edit")}
            </Button>
          )}
          {flags.is_delete && (
            <IconButton
              icon={Trash2}
              variant="danger"
              size="md"
              label={
                role.key === "admin"
                  ? tr("System role, can't be deleted")
                  : role.users_count > 0
                    ? tr("Remove this role from its users first")
                    : tr("Delete role")
              }
              disabled={role.key === "admin" || role.users_count > 0}
              onClick={() => onDelete(role)}
            />
          )}
        </div>
      </div>

      {(showModules || Channel) && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <div className="flex flex-wrap gap-2">
            {showModules &&
              perModule.map(({ module, granted, total }) => (
                <ModuleSummary key={module.key} label={module.label} granted={granted} total={total} />
              ))}
          </div>
          {Channel && (
            <span className="flex items-center gap-1.5 rounded-full border border-border bg-ink/[0.03] px-3 py-1 text-xs font-medium text-ink-secondary">
              <Channel aria-hidden="true" className="h-3.5 w-3.5 text-primary-light" />
              {tr(style.channel.label)}
            </span>
          )}
        </div>
      )}
    </article>
  );
}

export default memo(RoleCard);
