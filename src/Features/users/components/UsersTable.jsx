import { tr } from "@/i18n";
import { Pencil, RotateCcw, Trash2, UserCheck, UserX } from "lucide-react";
import { cn } from "@/utils/cn";
import Avatar from "@/Components/ui/Avatar";
import Badge from "@/Components/ui/Badge";
import Button from "@/Components/ui/Button";
import IconButton from "@/Components/ui/IconButton";
import {
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableLoading,
  TableRow,
} from "@/Components/ui/Table";
import { USER_COLUMNS, formatDate } from "../columns";
import { TYPE_META, typeLabel } from "../constants";

const Dash = () => <span className="text-ink-muted">—</span>;

function RoleBadges({ user }) {
  if (user.type === "super_admin") return <span className="text-ink-muted">{tr("All access")}</span>;
  if (user.roles.length === 0) return <Dash />;
  const shown = user.roles.slice(0, 2);
  const extra = user.roles.length - shown.length;
  return (
    <div className="flex flex-wrap gap-1">
      {shown.map((r) => (
        <Badge key={r.id} size="sm" square>
          {r.name}
        </Badge>
      ))}
      {extra > 0 && (
        <Badge size="sm" square>
          +{extra}
        </Badge>
      )}
    </div>
  );
}

function StatusBadge({ user }) {
  if (user.deleted)
    return (
      <Badge variant="danger" size="sm" dot>
        {tr("Deleted")}
      </Badge>
    );
  return (
    <Badge variant={user.active ? "success" : "neutral"} size="sm" dot>
      {user.active ? tr("Active") : tr("Inactive")}
    </Badge>
  );
}

export default function UsersTable({
  users,
  loading,
  stale,
  error,
  onRetry,
  isVisible,
  can,
  busyId,
  onEdit,
  onToggle,
  onDelete,
  onRestore,
}) {
  const visibleCols = USER_COLUMNS.filter((c) => isVisible(c.key)).length;
  const colSpan = visibleCols + 1;

  return (
    <Table bare className="min-w-[860px]" containerClassName={cn("transition-opacity", stale && "opacity-60")}>
      <TableHeader>
        <tr>
          {USER_COLUMNS.filter((c) => isVisible(c.key)).map((c) => (
            <TableHead key={c.key}>{tr(c.header)}</TableHead>
          ))}
          <TableHead align="end">{tr("Actions")}</TableHead>
        </tr>
      </TableHeader>

      <TableBody>
        {loading ? (
          <TableLoading rows={6} columns={colSpan} />
        ) : error ? (
          <TableEmpty colSpan={colSpan} title={tr("Couldn't load users")} description={error}>
            <Button variant="secondary" size="sm" onClick={onRetry}>
              {tr("Retry")}
            </Button>
          </TableEmpty>
        ) : users.length === 0 ? (
          <TableEmpty colSpan={colSpan} title={tr("No users found")} description={tr("Try changing the search or the filters.")} />
        ) : (
          users.map((user) => {
            const busy = busyId === user.id;
            const Icon = TYPE_META[user.type]?.icon;
            return (
              <TableRow key={user.id} className={cn(user.deleted && "opacity-70")}>
                {isVisible("user") && (
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar name={user.name} src={user.avatar} tone="primary" online={user.active && !user.deleted} />
                      <div className="min-w-0">
                        <b className="block truncate text-ink-strong">{user.name}</b>
                        <small className="block truncate text-ink-muted">{user.email || tr("No email")}</small>
                      </div>
                    </div>
                  </TableCell>
                )}

                {isVisible("phone") && <TableCell className="tnum">{user.phone || <Dash />}</TableCell>}

                {isVisible("type") && (
                  <TableCell>
                    <Badge variant={TYPE_META[user.type]?.variant ?? "neutral"} size="sm" icon={Icon}>
                      {tr(typeLabel(user.type))}
                    </Badge>
                  </TableCell>
                )}

                {isVisible("roles") && (
                  <TableCell>
                    <RoleBadges user={user} />
                  </TableCell>
                )}

                {isVisible("status") && (
                  <TableCell>
                    <StatusBadge user={user} />
                  </TableCell>
                )}

                {isVisible("joined") && (
                  <TableCell className="text-ink-muted">{formatDate(user.createdAt) || <Dash />}</TableCell>
                )}

                <TableCell align="end">
                  <div className="flex items-center justify-end gap-1">
                    {user.deleted ? (
                      can("is_restore") && (
                        <IconButton icon={RotateCcw} label={tr("Restore user")} disabled={busy} onClick={() => onRestore(user)} />
                      )
                    ) : (
                      <>
                        {can("is_update") && (
                          <IconButton icon={Pencil} label={tr("Edit user")} disabled={busy} onClick={() => onEdit(user)} />
                        )}
                        {can("is_status") && (
                          <IconButton
                            icon={user.active ? UserX : UserCheck}
                            label={user.active ? tr("Deactivate user") : tr("Activate user")}
                            disabled={busy}
                            onClick={() => onToggle(user)}
                          />
                        )}
                        {can("is_delete") && (
                          <IconButton
                            icon={Trash2}
                            label={tr("Delete user")}
                            variant="danger"
                            disabled={busy}
                            onClick={() => onDelete(user)}
                          />
                        )}
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          })
        )}
      </TableBody>
    </Table>
  );
}
