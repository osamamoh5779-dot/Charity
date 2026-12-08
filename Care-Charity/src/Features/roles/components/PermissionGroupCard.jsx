import { tr } from "@/i18n";
import { memo, useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/utils/cn";
import Badge from "@/components/ui/Badge";
import IconButton from "@/components/ui/IconButton";
import Switch from "@/components/ui/Switch";

const humanize = (s) => s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
const tileLabel = (perm) => (perm.action === "custom" ? perm.label : tr(humanize(perm.action)));
const stop = (e) => e.stopPropagation();

function PermissionTile({ group, perm, checked, disabled, onToggle }) {
  return (
    <div
      title={perm.description || undefined}
      className={cn(
        "flex h-11 min-w-36 items-center justify-between gap-6 rounded-lg border px-3.5 transition-colors",
        checked ? "border-primary/40 bg-primary/10" : "border-border bg-canvas/40",
      )}
    >
      <span className={cn("text-[13px] font-medium", checked ? "text-ink" : "text-ink-soft")}>{tileLabel(perm)}</span>
      <Switch
        aria-label={`${group}: ${tileLabel(perm)}`}
        checked={checked}
        disabled={disabled}
        onChange={(e) => onToggle([perm.key], e.target.checked)}
      />
    </div>
  );
}

 
function PermissionGroupCard({ module, enabled, editable, onChange, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = useId();
  const Icon = module.icon;

  const viewKey = module.permissions.find((p) => p.action === "view")?.key;
  const keys = module.permissions.map((p) => p.key);
  const granted = keys.filter((k) => enabled.has(k)).length;
  const allOn = granted === keys.length;

  const toggle = (changed, on) => onChange(on && viewKey && !changed.includes(viewKey) ? [...changed, viewKey] : changed, on);

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card">
      <header
        onClick={() => setOpen((o) => !o)}
        className="flex cursor-pointer select-none flex-wrap items-center justify-between gap-3 px-5 py-4"
      >
        <div className="flex min-w-0 items-center gap-3.5">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border-light bg-primary/10 text-primary-light"
          >
            <Icon className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="m-0 text-sm font-semibold text-ink">{module.label}</h4>
              {module.key !== "other" && (
                <Badge variant="info" size="xs" square className="font-mono">
                  {module.key}
                </Badge>
              )}
            </div>
            {module.description && <p className="m-0 mt-0.5 text-xs text-ink-secondary">{module.description}</p>}
          </div>
        </div>

        <div className="flex items-center gap-3" onClick={stop}>
          <span className="rounded-full border border-border bg-sidebar px-2.5 py-1 text-[11px] font-medium text-ink-secondary tnum">
            <span className={granted ? "text-primary-light" : undefined}>{granted}</span> / {keys.length}{" "}{tr("selected")}
          </span>
          <span className="flex items-center gap-2 rounded-lg border border-border bg-sidebar px-2.5 py-1.5">
            <span className="text-xs font-medium text-ink-soft">{tr("Select all")}</span>
            <Switch
              aria-label={`${tr("Select all permissions")}: ${module.label}`}
              checked={allOn}
              disabled={!editable}
              onChange={(e) => toggle(keys, e.target.checked)}
            />
          </span>
          <IconButton
            icon={ChevronDown}
            label={`${tr(open ? "Collapse" : "Expand")} ${module.label}`}
            aria-expanded={open}
            aria-controls={bodyId}
            onClick={() => setOpen((o) => !o)}
            className={cn("transition-transform", open && "rotate-180")}
          />
        </div>
      </header>

      {open && (
        <div id={bodyId} className="flex flex-wrap gap-3 border-t border-border px-5 py-4">
          {module.permissions.map((perm) => (
            <PermissionTile key={perm.key} group={module.label} perm={perm} checked={enabled.has(perm.key)} disabled={!editable} onToggle={toggle} />
          ))}
        </div>
      )}
    </section>
  );
}

export default memo(PermissionGroupCard);
