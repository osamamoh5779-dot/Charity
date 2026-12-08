import { tr } from "@/i18n";
import { useCallback, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import {
  Hash,
  LayoutGrid,
  Monitor,
  SlidersHorizontal,
  Smartphone,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import InfoBanner from "@/components/ui/InfoBanner";
import Input from "@/components/ui/Input";
import Switch from "@/components/ui/Switch";
import Tabs from "@/components/ui/Tabs";
import TextArea from "@/components/ui/TextArea";
import useCatalog from "../hooks/useCatalog";
import useRoleEditor from "../hooks/useRoleEditor";
import useRoles, { FLAGS_PROBE, useRole } from "../hooks/useRoles";
import { splitCatalog } from "../permissions";
import PermissionGroupCard from "./PermissionGroupCard";
import RoleCardSkeleton from "./RoleCardSkeleton";
import { permissionKeys } from "../permissions";

const SURFACES = [
  { key: "web", label: "Web dashboard", icon: Monitor },
  { key: "mobile", label: "Mobile app", icon: Smartphone },
];

function Skeleton() {
  return (
    <div className="space-y-5 p-6" role="status" aria-busy="true">
      <span className="sr-only">{tr("Loading role")}</span>
      <RoleCardSkeleton />
      <RoleCardSkeleton />
    </div>
  );
}

export function RoleEditorForm({
  role,
  modules,
  readOnly = false,
  template = null,
}) {
  const navigate = useNavigate();
  const editor = useRoleEditor(role, modules, template);
  const { isNew, form, errors, serverErrors: server } = editor;
  const [tab, setTab] = useState("resources");

  const { resources, custom } = splitCatalog(modules);
  const customCount = custom?.permissions.length ?? 0;
  const editable = !readOnly;
  const allKeys = permissionKeys(modules);
  const totalCount = allKeys.length;
  const selectedCount = allKeys.filter((k) => editor.enabled.has(k)).length;

  const leave = () => navigate("/roles");
  const [confirmLeave, setConfirmLeave] = useState(false);
  const closeConfirm = useCallback(() => setConfirmLeave(false), []);
  const cancel = () =>
    editor.dirty && editable ? setConfirmLeave(true) : leave();
  const onSubmit = (e) => {
    e.preventDefault();
    if (editable) editor.submit(() => navigate("/roles"));
  };

  const saveLabel = tr(isNew ? "Create Role" : "Save changes");
  const heading = tr(isNew ? "Create New Role" : "Edit Role");

  return (
    <form onSubmit={onSubmit} noValidate className="relative">
      <div className="space-y-6 p-6">
        <PageHeader
          breadcrumb={[
            "System",
            "Roles & Permissions",
            isNew ? "New Role" : "Edit Role",
          ]}
          title={heading}
          badge={
            <Badge variant="info" size="sm" square>
              {tr("RBAC Security")}
            </Badge>
          }
          description={tr(
            "Define role identification, sign-in access surfaces, and granular resource permissions.",
          )}
          onBack={cancel}
          actions={
            <>
              <Button variant="secondary" onClick={cancel}>
                {tr("Cancel")}
              </Button>
              {editable && (
                <Button type="submit" loading={editor.saving}>
                  {isNew ? tr("Save Role") : saveLabel}
                </Button>
              )}
            </>
          }
        />

        {readOnly && (
          <InfoBanner variant="warning">
            {tr("You don't have permission to")}{" "}
            {isNew ? tr("create") : tr("edit")}{" "}
            {tr("roles, so this page is read-only.")}
          </InfoBanner>
        )}
        {editor.error && (
          <InfoBanner variant="error">{editor.error}</InfoBanner>
        )}

        <section className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-xl">
          <div className="grid gap-5 lg:grid-cols-2">
            <Input
              label={tr("Name")}
              required
              mono
              leftIcon={Hash}
              placeholder={tr("e.g. city_manager")}
              hint={
                isNew
                  ? tr("Lowercase letters, numbers and underscores only.")
                  : tr("The name can't be changed.")
              }
              value={form.key}
              onChange={editor.onKeyChange}
              error={errors.key ?? server?.name?.[0]}
              disabled={!isNew || !editable}
            />
            <Input
              label={tr("Display Name")}
              required
              placeholder={tr("e.g. City Operations Manager")}
              hint={tr("Human-readable label visible in user listings.")}
              value={form.name}
              onChange={editor.onNameChange}
              maxLength={255}
              error={errors.name ?? server?.display_name?.[0]}
              disabled={!editable}
            />
          </div>

          <TextArea
            label={tr("Description")}
            rows={4}
            placeholder={tr(
              "Describe the operational responsibilities, field authority, and scope of this role...",
            )}
            value={form.description}
            onChange={editor.setDescription}
            maxLength={255}
            error={errors.description ?? server?.description?.[0]}
            disabled={!editable}
          />

          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-2 p-0 text-xs font-medium text-ink-secondary">
              {tr("Users with this role can sign in on:")}
            </legend>
            <div className="flex flex-wrap gap-3">
              {SURFACES.map(({ key, label, icon: Icon }) => (
                <div
                  key={key}
                  className={`flex items-center gap-3 rounded-lg border px-3.5 py-2 transition-colors ${
                    editor.surfaces[key]
                      ? "border-primary/40 bg-primary/10"
                      : "border-border bg-sidebar"
                  }`}
                >
                  <Icon
                    aria-hidden="true"
                    className="h-4 w-4 text-primary-light"
                  />
                  <span className="text-[13px] font-medium text-ink-soft">
                    {tr(label)}
                  </span>
                  <Switch
                    aria-label={tr(label)}
                    checked={editor.surfaces[key]}
                    disabled={!editable}
                    onChange={(e) => editor.setSurface(key, e.target.checked)}
                  />
                </div>
              ))}
            </div>
            {errors.surfaces && (
              <p className="mt-1.5 text-[11px] text-danger">
                {errors.surfaces}
              </p>
            )}
          </fieldset>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <div className="border-b border-border pb-3">
              <Tabs
                value={tab}
                onChange={setTab}
                items={[
                  {
                    value: "resources",
                    label: tr("Resources"),
                    count: resources.length,
                    icon: LayoutGrid,
                  },
                  {
                    value: "custom",
                    label: tr("Custom Permissions"),
                    count: customCount,
                    icon: SlidersHorizontal,
                  },
                ]}
              />
            </div>

            <div className="flex items-center gap-3 justify-end">
              <span className="text-xs text-ink-secondary tnum">
                <strong className="font-semibold text-primary-light">
                  {selectedCount}
                </strong>
                {" / "}
                {totalCount} {tr("selected")}
              </span>

              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-card px-3.5 py-2">
                <span className="text-[13px] font-medium text-ink">
                  {tr("Select All")}
                </span>
                <Switch
                  aria-label={tr("Select all permissions")}
                  checked={editor.allOn}
                  disabled={!editable || modules.length === 0}
                  onChange={(e) => editor.toggleAll(e.target.checked)}
                />
              </label>
            </div>
          </div>
        </div>

        <div className="space-y-4 pb-4" role="tabpanel">
          {modules.length === 0 ? (
            <RoleCardSkeleton />
          ) : tab === "resources" ? (
            resources.map((m) => (
              <PermissionGroupCard
                key={m.key}
                module={m}
                enabled={editor.enabled}
                editable={editable}
                onChange={editor.change}
              />
            ))
          ) : custom ? (
            <PermissionGroupCard
              module={custom}
              enabled={editor.enabled}
              editable={editable}
              onChange={editor.change}
            />
          ) : (
            <p className="m-0 rounded-xl border border-border bg-card px-5 py-10 text-center text-sm text-ink-secondary">
              {tr("No custom permissions are available.")}
            </p>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmLeave}
        title={tr("Discard unsaved changes?")}
        confirmLabel={tr("Discard changes")}
        cancelLabel={tr("Keep editing")}
        onConfirm={leave}
        onCancel={closeConfirm}
      >
        {isNew
          ? tr("The role you're creating hasn't been saved.")
          : tr("Your edits to this role haven't been saved.")}{" "}
        {tr("If you leave now they'll be lost.")}
      </ConfirmDialog>

      {editor.dirty && editable && (
        <div className="sticky bottom-0 z-30 border-t border-border bg-sidebar/90 px-6 py-3 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-4">
            <p className="m-0 flex items-center gap-2 text-xs font-medium text-ink-secondary">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-warning motion-safe:animate-pulse"
              />
              {tr("Unsaved role changes")}
            </p>
            <div className="flex items-center gap-3">
              <Button variant="secondary" onClick={cancel}>
                {tr("Cancel")}
              </Button>
              <Button type="submit" loading={editor.saving}>
                {saveLabel}
              </Button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}

export default function RoleEditor() {
  const { roleId } = useParams();
  const isNew = roleId === undefined;
  const navigate = useNavigate();
  const { state } = useLocation();

  const modules = useCatalog();
  const probe = useRoles(FLAGS_PROBE);
  const existing = useRole(isNew ? null : roleId);

  if (!isNew && existing.loading) return <Skeleton />;

  if (!isNew && !existing.role) {
    return (
      <div className="p-6">
        <div className="rounded-2xl border border-border bg-card px-5 py-16 text-center shadow-xl">
          <p className="m-0 text-sm font-medium text-ink">
            {tr("Couldn't load this role")}
          </p>
          <p className="mb-0 mt-1 text-xs text-ink-secondary">
            {existing.error || tr("It may have been deleted.")}
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate("/roles")}
            >
              {tr("Back to roles")}
            </Button>
            <Button size="sm" onClick={existing.reload}>
              {tr("Retry")}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const allowed = isNew ? probe.flags.is_store : probe.flags.is_update;
  const readOnly = !probe.loading && !probe.error && !allowed;

  return (
    <RoleEditorForm
      key={existing.role?.id ?? "new"}
      role={existing.role}
      modules={modules}
      readOnly={readOnly}
      template={isNew ? (state?.template ?? null) : null}
    />
  );
}
