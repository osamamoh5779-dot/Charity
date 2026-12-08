import { tr } from "@/i18n";
import { memo} from "react";
import { Eye, Monitor, Pencil, Smartphone, Trash2 } from "lucide-react";
import { cn } from "@/utils/cn";
import Badge from "@/components/ui/Badge";
import IconButton from "@/components/ui/IconButton";
import ProgressBar from "@/components/ui/ProgressBar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import { FALLBACK_ROLE_STYLE, ROLE_STYLES } from "../constants";
import { countPermissions } from "../permissions";



const t = (text) => (text ? tr(text) : text);

function deleteLabel(role) {
  if (role.key === "admin") return tr("System role, can't be deleted");
  if (role.users_count > 0) return tr("Remove this role from its users first");
  return tr("Delete role");
}

const RoleRow = memo(function RoleRow({
  role,
  modules,
  flags,
  isVisible,
  onShow,
  onEdit,
  onDelete,
}) {
  const style = ROLE_STYLES[role.key] ?? FALLBACK_ROLE_STYLE;
  const Icon = style.icon;

    const total = countPermissions(modules);
    const granted = role.permissions_count;
    const percent = total
      ? Math.min(100, Math.round((granted / total) * 100))
      : 0;

  return (
    <TableRow>
      
      <TableCell>
        <div className="flex items-start gap-3">
          {isVisible("role") && (
            <span
              aria-hidden="true"
              className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary-light"
            >
              <Icon className="h-5 w-5" />
            </span>
          )}
          <div className="min-w-0">
            {isVisible("role") && (
              <button
                type="button"
                onClick={() => onShow?.(role)}
                className="cursor-pointer border-0 bg-transparent p-0 text-start text-sm font-semibold text-ink hover:text-primary-light focus-visible:outline-2 focus-visible:outline-primary"
              >
                {t(role.name)}
              </button>
            )}
            {isVisible("description") && role.description && (
              <p
                className="m-0 mt-0.5 max-w-sm truncate text-xs text-ink-secondary"
                title={t(role.description)}
              >
                {t(role.description)}
              </p>
            )}
            <div className="mt-1.5 flex flex-wrap gap-1.5 empty:hidden">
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
      </TableCell>

      {isVisible("users") && (
        <TableCell align="center">
          <span className="font-semibold text-ink tnum">
            {role.users_count.toLocaleString("en-US")}
          </span>
        </TableCell>
      )}

      {isVisible("permissions") && (
        <TableCell>
          <div className="flex w-44 flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-ink-secondary">
                <strong className="font-semibold text-primary-light tnum">
                  {granted}
                </strong>{" "}
                {tr("of")} {total}
              </span>
              <span className="font-semibold text-primary-light tnum">
                {percent}%
              </span>
            </div>
            <ProgressBar value={granted} max={total} size="sm" />
          </div>
        </TableCell>
      )}

     

      <TableCell align="center">
        <div className="flex items-center justify-center gap-1">
          {onShow && (
            <IconButton
              icon={Eye}
              size="md"
              label={tr("Show")}
              onClick={() => onShow(role)}
            />
          )}
          {flags.is_update && (
            <IconButton
              icon={Pencil}
              size="md"
              label={tr("Edit")}
              onClick={() => onEdit(role)}
            />
          )}
          {flags.is_delete && (
            <IconButton
              icon={Trash2}
              variant="danger"
              size="md"
              label={deleteLabel(role)}
              disabled={role.key === "admin" || role.users_count > 0}
              onClick={() => onDelete(role)}
            />
          )}
        </div>
      </TableCell>
    </TableRow>
  );
});

export default function RolesTable({
  roles,
  modules,
  flags,
  isVisible,
  onShow,
  onEdit,
  onDelete,
  stale,
}) {
  return (
    <div
      aria-busy={stale}
      className={cn("transition-opacity", stale && "opacity-60")}
    >
      <Table>
        <TableHeader>
          <TableRow hoverable={false}>
            <TableHead>{tr("Role")}</TableHead>
            {isVisible("users") && (
              <TableHead align="center">{tr("Users")}</TableHead>
            )}
            {isVisible("permissions") && (
              <TableHead>{tr("Permissions")}</TableHead>
            )}
            
            <TableHead align="center">{tr("Actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {roles.map((role) => (
            <RoleRow
              key={role.id}
              role={role}
              modules={modules}
              flags={flags}
              isVisible={isVisible}
              onShow={onShow}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
