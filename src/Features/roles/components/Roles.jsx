import { tr } from "@/i18n";
import { useCallback, useMemo } from "react";
import { useNavigate } from "react-router";
import { Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ExportMenu from "@/components/ExportMenu";
import Button from "@/components/ui/Button";
import useColumnVisibility from "@/hooks/useColumnVisibility";
import useTableExport from "@/hooks/useTableExport";
import { ROLE_COLUMNS, SURFACE_COLUMN_KEYS } from "../columns";
import useCatalog from "../hooks/useCatalog";
import useRoleFilters from "../hooks/useRoleFilters";
import useRoles, { useLoadAllRoles } from "../hooks/useRoles";
import { summarizeModules } from "../permissions";
import RolesList from "./RolesList";

export default function Roles() {
  const filters = useRoleFilters();
  const list = useRoles(filters.query);
  const modules = useCatalog();
  const navigate = useNavigate();

  const openCreate = useCallback(() => navigate("/roles/new"), [navigate]);
  const openShow = useCallback((role) => navigate(`/roles/${role.id}`), [navigate]);
  const openEdit = useCallback((role) => navigate(`/roles/${role.id}/edit`), [navigate]);

  const hasSurfaces = list.roles.some((r) => r.surfaces);
  const columns = useMemo(
    () => (hasSurfaces ? ROLE_COLUMNS : ROLE_COLUMNS.filter((c) => !SURFACE_COLUMN_KEYS.includes(c.key))),
    [hasSurfaces],
  );
  const visibility = useColumnVisibility(columns);
  const loadAllRoles = useLoadAllRoles(filters.search);
  const exporter = useTableExport({
    filename: "roles",
    title: tr("Roles & Permissions"),
    columns: visibility.visible,
    load: async () => (await loadAllRoles()).map((role) => ({ ...role, summary: summarizeModules(modules, role.permissions) })),
  });

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        breadcrumb={["System", "Roles & Permissions"]}
        title={tr("Roles & Permissions")}
        description={tr("Define roles and control what each one is allowed to do across the platform")}
        actions={
          <>
            <ExportMenu visibility={visibility} exporter={exporter} disabled={list.loading || list.roles.length === 0} />
            {list.flags.is_store && (
              <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreate}>
                {tr("New Role")}
              </Button>
            )}
          </>
        }
      />

      <RolesList
        list={list}
        filters={filters}
        modules={modules}
        isVisible={visibility.isVisible}
        onShow={openShow}
        onEdit={openEdit}
        onCreate={openCreate}
      />
    </div>
  );
}
