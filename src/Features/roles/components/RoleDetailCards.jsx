import { tr } from "@/i18n";
import { Check, UserX } from "lucide-react";
import { cn } from "@/utils/cn";
import Badge from "@/components/ui/Badge";
import ProgressBar from "@/components/ui/ProgressBar";
import { TONES, accessLevel } from "../roleStyles";

export function GradientCard({ tone = "primary", className, children, ...props }) {
  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-linear-to-br shadow-xl",
        TONES[tone].card,
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}

export function IconTile({ icon: Icon, tone = "primary", className }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-linear-to-br shadow-lg",
        TONES[tone].icon,
        className,
      )}
    >
      <Icon className="h-5 w-5" />
    </span>
  );
}

export function StatCard({ icon, label, tone, footer, progress, children }) {
  return (
    <GradientCard tone={tone} className="flex flex-col gap-3 p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="m-0 max-w-28 text-[11px] font-semibold uppercase tracking-widest text-ink-secondary">{label}</p>
        <IconTile icon={icon} tone={tone} className="h-9 w-9 rounded-lg" />
      </div>
      <div className="text-3xl font-bold leading-none tracking-tight text-ink">{children}</div>
      {progress && <ProgressBar value={progress.value} max={progress.max} size="sm" />}
      {footer && <p className="m-0 mt-auto flex items-center gap-2 border-t border-border pt-3 text-xs text-ink-secondary">{footer}</p>}
    </GradientCard>
  );
}

const tileLabel = (p) => (p.action === "custom" ? p.label : p.label.replace(/ list$/i, ""));

 
export function ModuleAccessCard({ module, enabled, grantedOnly = false, tone = "primary", title, className }) {
  const Icon = module.icon;
  const total = module.permissions.length;
  const granted = module.permissions.filter((p) => enabled.has(p.key)).length;
  const level = accessLevel(module, enabled);
  const listed = grantedOnly ? module.permissions.filter((p) => enabled.has(p.key)) : module.permissions;

  return (
    <GradientCard tone={granted ? tone : "primary"} className={cn("flex flex-col p-5", !granted && "opacity-80", className)}>
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <IconTile icon={Icon} tone={tone} className="h-10 w-10" />
          <div className="min-w-0">
            <h3 className="m-0 truncate text-sm font-semibold text-ink">{title ?? module.label}</h3>
            <Badge size="xs" square variant="neutral" className="mt-1 font-mono">
              {module.key === "other" ? tr("custom") : module.key}
            </Badge>
          </div>
        </div>
        <span className="rounded-full border border-border bg-sidebar px-2.5 py-1 text-[11px] font-semibold text-ink-secondary tnum">
          <span className={granted ? TONES[tone].text : undefined}>{granted}</span> / {total}
        </span>
      </header>

      <ProgressBar value={granted} max={total} size="sm" className="mt-4" />

      <ul className="m-0 mt-4 flex list-none flex-wrap gap-2 p-0">
        {listed.map((p) => {
          const on = enabled.has(p.key);
          return (
            <li
              key={p.key}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium",
                on ? "border-primary/40 bg-primary/10 text-primary-light" : "border-border bg-canvas/40 text-ink-muted",
              )}
            >
              {on && <Check aria-hidden="true" className="h-3.5 w-3.5" />}
              {tileLabel(p)}
              <span className="sr-only">{on ? tr(" (granted)") : tr(" (not granted)")}</span>
            </li>
          );
        })}
      </ul>

      <footer className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-3 text-xs text-ink-secondary">
        <span className="flex min-w-0 items-center gap-2">
          <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-ink-muted" />
          <span className="truncate">{tr("Scope:")}{" "}{module.scope || module.description || module.label}</span>
        </span>
        <Badge size="xs" square variant={level.variant} className="shrink-0 font-semibold">
          {level.label}
        </Badge>
      </footer>
    </GradientCard>
  );
}

export function EmptyMembers({ children }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-canvas/30 px-4 py-8 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-sidebar text-ink-secondary">
        <UserX aria-hidden="true" className="h-5 w-5" />
      </span>
      {children}
    </div>
  );
}
