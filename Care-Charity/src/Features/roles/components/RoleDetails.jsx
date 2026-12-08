import { tr } from "@/i18n";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  Copy,
  Fingerprint,
  KeyRound,
  LayoutGrid,
  Lock,
  Monitor,
  Pencil,
  ShieldCheck,
  Smartphone,
  UserPlus,
  Users,
} from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Switch from "@/components/ui/Switch";
import Tabs from "@/components/ui/Tabs";
import { FALLBACK_ROLE_STYLE, ROLE_STYLES } from "../constants";
import useCatalog from "../hooks/useCatalog";
import useRoles, { FLAGS_PROBE, useRole } from "../hooks/useRoles";
import { splitCatalog } from "../permissions";
import { EmptyMembers, GradientCard, IconTile, ModuleAccessCard, StatCard } from "./RoleDetailCards";
import RoleCardSkeleton from "./RoleCardSkeleton";

const READ_ONLY_ACTIONS = new Set(["view", "show"]);
const TONE_BY_VARIANT = { purple: "purple", success: "teal", warning: "warning" };

function profileOf(granted, total, all) {
  if (granted === 0) return { label: tr("No Access"), note: tr("Nothing is granted yet") };
  if (granted === total) return { label: tr("Full Access"), note: tr("Unrestricted administration") };
  if (all.every((p) => READ_ONLY_ACTIONS.has(p.action) || p.action === "custom"))
    return { label: tr("Read-Only"), note: tr("Audit & Oversight Enforced") };
  return { label: tr("Read & Write"), note: tr("Operational access") };
}

function SurfaceRow({ icon, title, subtitle, allowed }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-canvas/40 p-3.5">
      <div className="flex min-w-0 items-center gap-3">
        <IconTile icon={icon} tone={allowed ? "primary" : "warning"} className="h-10 w-10" />
        <div className="min-w-0">
          <p className="m-0 text-sm font-semibold text-ink">{title}</p>
          <p className="m-0 text-xs text-ink-secondary">{subtitle}</p>
        </div>
      </div>
      <Badge size="sm" dot variant={allowed ? "success" : "danger"}>
        {allowed ? tr("Allowed") : tr("Blocked")}
      </Badge>
    </div>
  );
}

function Details({ role, modules, flags }) {
  const navigate = useNavigate();
  const [scope, setScope] = useState("all");
  const [grantedOnly, setGrantedOnly] = useState(true);

  const style = ROLE_STYLES[role.key] ?? FALLBACK_ROLE_STYLE;
  const tone = TONE_BY_VARIANT[style.variant] ?? "primary";
  const isSystem = role.key === "admin";

  const data = useMemo(() => {
    const enabled = new Set(role.permissions);
    const { resources, custom } = splitCatalog(modules);
    const count = (m) => m.permissions.filter((p) => enabled.has(p.key)).length;
    const all = modules.flatMap((m) => m.permissions);
    const grantedPerms = all.filter((p) => enabled.has(p.key));
    const sections = custom ? [...resources, custom] : resources;
    return {
      enabled,
      resources,
      custom,
      total: all.length,
      granted: grantedPerms.length,
      grantedResources: resources.reduce((n, m) => n + count(m), 0),
      grantedCustom: custom ? count(custom) : 0,
      covered: sections.filter((m) => count(m) > 0).length,
      sections: sections.length,
      profile: profileOf(grantedPerms.length, all.length, grantedPerms),
      count,
    };
  }, [role.permissions, modules]);

  const visible = (list) => (grantedOnly ? list.filter((m) => data.count(m) > 0) : list);
  const shownResources = scope === "custom" ? [] : visible(data.resources);
  const shownCustom = scope !== "resources" && data.custom && visible([data.custom]).length ? data.custom : null;
  const nothingShown = shownResources.length === 0 && !shownCustom;

  const goUsers = () => navigate("/users");

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate("/roles")}
          className="inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-sm font-medium text-primary-light hover:underline focus-visible:outline-2 focus-visible:outline-primary-light"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4 rtl:rotate-180" />
          {tr("Back to Roles")}
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <Badge square size="md" className="font-mono">
            {tr("Role ID: #")}{role.id}
          </Badge>
          <Badge variant="success" dot>
            {tr("RBAC Guard: Enforced")}
          </Badge>
        </div>
      </div>

      <GradientCard tone={tone} className="p-6">
        <div aria-hidden="true" className="pointer-events-none absolute -end-20 -top-24 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <IconTile icon={style.icon} tone={tone} className="h-16 w-16 rounded-2xl [&>svg]:h-8 [&>svg]:w-8" />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="m-0 text-3xl font-bold tracking-tight text-ink">{role.name}</h1>
                {isSystem && (
                  <Badge variant="info" size="sm">
                    {tr("System Role")}
                  </Badge>
                )}
                <Badge square size="sm" className="font-mono">
                  {tr("slug:")}{" "}{role.key}
                </Badge>
              </div>
              {role.description && <p className="m-0 mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">{role.description}</p>}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {flags.is_store && (
              <Button variant="secondary" leftIcon={<Copy className="h-4 w-4" />} onClick={() => navigate("/roles/new", { state: { template: role } })}>
                {tr("Duplicate")}
              </Button>
            )}
            <Button variant="secondary" leftIcon={<UserPlus className="h-4 w-4" />} onClick={goUsers}>
              {tr("Assign Users")}
            </Button>
            {flags.is_update && (
              <Button leftIcon={<Pencil className="h-4 w-4" />} onClick={() => navigate(`/roles/${role.id}/edit`)}>
                {tr("Edit Role")}
              </Button>
            )}
          </div>
        </div>
      </GradientCard>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Users}
          tone="purple"
          label={tr("Users Assigned")}
          footer={role.users_count ? tr("Accounts currently bound") : tr("No accounts currently bound")}
        >
          {role.users_count.toLocaleString("en-US")} <span className="text-sm font-medium text-ink-secondary">{tr("active seats")}</span>
        </StatCard>
        <StatCard
          icon={KeyRound}
          tone="primary"
          label={tr("Permissions Granted")}
          progress={{ value: data.granted, max: data.total }}
        >
          {data.granted} <span className="text-sm font-medium text-ink-secondary">/ {data.total}{" "}{tr("rules")}</span>
        </StatCard>
        <StatCard
          icon={LayoutGrid}
          tone="teal"
          label={tr("Modules Covered")}
          progress={{ value: data.covered, max: data.sections }}
        >
          {data.covered} <span className="text-sm font-medium text-ink-secondary">/ {data.sections}{" "}{tr("sections")}</span>
        </StatCard>
        <StatCard
          icon={ShieldCheck}
          tone="warning"
          label={tr("Role Profile")}
          footer={
            <>
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-success" />
              <span className="text-success">{data.profile.note}</span>
            </>
          }
        >
          {data.profile.label}
        </StatCard>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-5">
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-linear-to-br from-card-hover/50 to-card p-5 shadow-xl">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="m-0 text-lg font-bold text-ink">{tr("Permissions Breakdown")}</h2>
                <Badge variant="info" size="sm">
                  {data.granted}{" "}{tr("Active")}
                </Badge>
              </div>
              <p className="m-0 mt-1 max-w-xs text-xs text-ink-secondary">
                {tr("Active capabilities grouped by operational resource and service domain")}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Tabs
                value={scope}
                onChange={setScope}
                variant="segmented"
                items={[
                  { value: "all", label: tr("All"), count: data.granted },
                  { value: "resources", label: tr("Resources"), count: data.grantedResources },
                  { value: "custom", label: tr("Custom"), count: data.grantedCustom },
                ]}
              />
              <Switch label={tr("Granted Only")} checked={grantedOnly} onChange={(e) => setGrantedOnly(e.target.checked)} />
            </div>
          </section>

          {nothingShown ? (
            <p className="m-0 rounded-2xl border border-border bg-card px-5 py-12 text-center text-sm text-ink-secondary">
              {data.granted === 0 ? tr("This role has no permissions yet.") : tr("No permissions match this filter.")}
            </p>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {shownResources.map((m) => (
                <ModuleAccessCard key={m.key} module={m} enabled={data.enabled} grantedOnly={grantedOnly} />
              ))}
              {shownCustom && (
                <ModuleAccessCard
                  module={shownCustom}
                  enabled={data.enabled}
                  grantedOnly={grantedOnly}
                  tone="warning"
                  title={tr("Custom Permissions")}
                  className="md:col-span-2"
                />
              )}
            </div>
          )}
        </div>

        <aside className="space-y-5">
          {role.surfaces && (
            <GradientCard tone="primary" className="space-y-4 p-5">
              <div>
                <h2 className="m-0 text-base font-bold text-ink">{tr("Sign-in Access Surfaces")}</h2>
                <p className="m-0 mt-1 text-xs text-ink-secondary">{tr("Endpoints accessible by accounts with this role")}</p>
              </div>
              <SurfaceRow icon={Monitor} title={tr("Web Dashboard")} subtitle={tr("Operations console")} allowed={role.surfaces.web} />
              <SurfaceRow icon={Smartphone} title={tr("Mobile Application")} subtitle={tr("iOS & Android companion")} allowed={role.surfaces.mobile} />
            </GradientCard>
          )}

          <GradientCard tone="purple" className="space-y-4 p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="m-0 text-base font-bold text-ink">{tr("Assigned Members")}</h2>
                <p className="m-0 mt-1 text-xs text-ink-secondary">{tr("Operations personnel bound to this role")}</p>
              </div>
              <Badge size="sm" className="tnum">
                {role.users_count}
              </Badge>
            </div>
            <EmptyMembers>
              {role.users_count === 0 ? (
                <>
                  <p className="m-0 text-sm font-semibold text-ink">{tr("No users assigned yet")}</p>
                  <p className="m-0 text-xs text-ink-secondary">{tr("Operations personnel bound to this role will appear here automatically")}</p>
                </>
              ) : (
                <p className="m-0 text-sm font-semibold text-ink">
                  {role.users_count} {role.users_count === 1 ? tr("user holds") : tr("users hold")}{" "}{tr("this role")}
                </p>
              )}
              <Button variant="secondary" size="sm" className="mt-2" leftIcon={<Fingerprint className="h-4 w-4" />} onClick={goUsers}>
                {role.users_count === 0 ? tr("Assign Users to Role") : tr("Manage users")}
              </Button>
            </EmptyMembers>
          </GradientCard>

          {isSystem && (
            <GradientCard tone="warning" className="flex items-center justify-between gap-3 p-5">
              <div className="flex items-center gap-3">
                <IconTile icon={Lock} tone="warning" className="h-10 w-10" />
                <div>
                  <p className="m-0 text-sm font-semibold text-ink">{tr("System Protected")}</p>
                  <p className="m-0 text-xs text-ink-secondary">{tr("System core roles cannot be deleted")}</p>
                </div>
              </div>
              <Badge variant="warning" size="sm" square className="font-bold tracking-wider">
                {tr("LOCKED")}
              </Badge>
            </GradientCard>
          )}
        </aside>
      </div>
    </div>
  );
}

export default function RoleDetails() {
  const { roleId } = useParams();
  const navigate = useNavigate();
  const modules = useCatalog();
  const probe = useRoles(FLAGS_PROBE);
  const { role, loading, error, reload } = useRole(roleId);

  if (loading || (role && modules.length === 0)) {
    return (
      <div className="space-y-5 p-6" role="status" aria-busy="true">
        <span className="sr-only">{tr("Loading role")}</span>
        <RoleCardSkeleton />
        <RoleCardSkeleton />
      </div>
    );
  }

  if (!role) {
    return (
      <div className="p-6">
        <div className="rounded-2xl border border-border bg-card px-5 py-16 text-center shadow-xl">
          <p className="m-0 text-sm font-medium text-ink">{tr("Couldn't load this role")}</p>
          <p className="mb-0 mt-1 text-xs text-ink-secondary">{error || tr("It may have been deleted.")}</p>
          <div className="mt-4 flex justify-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => navigate("/roles")}>
              {tr("Back to roles")}
            </Button>
            <Button size="sm" onClick={reload}>
              {tr("Retry")}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <Details role={role} modules={modules} flags={probe.flags} />;
}
