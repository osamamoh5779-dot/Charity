import { tr } from "@/i18n";
import { useCallback, useEffect, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import InfoBanner from "@/components/ui/InfoBanner";
import { useDeleteRole } from "../hooks/useRoles";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableLoading,
  TableRow,
} from "@/components/ui/Table";
import RolesTable from "./RolesTable";
import RolesEmptyState from "./RolesEmptyState";
import RolesPagination from "./RolesPagination";
import RolesToolbar from "./RolesToolbar";

const count = (n) => n.toLocaleString("en-US");
const Num = ({ children }) => (
  <span className="font-semibold text-ink tnum">{children}</span>
);

function StatusText({ loading, roles, meta, search }) {
  if (loading) return tr("Loading roles…");
  const match = search ? ` ${tr("matching “{search}”", { search })}` : "";
  if (roles.length === 0)
    return search
      ? tr("No roles match “{search}”", { search })
      : tr("No roles");

  const noun = (n) => tr(n === 1 ? "role" : "roles");
  if (!meta) {
    return (
      <>
        {tr("Showing all")} <Num>{count(roles.length)}</Num>{" "}
        {noun(roles.length)}
        {match}
      </>
    );
  }
  return (
    <>
      {tr("Showing")} <Num>{`${count(meta.from)}–${count(meta.to)}`}</Num>{" "}
      {tr("of")} <Num>{count(meta.total)}</Num> {noun(meta.total)}
      {match}
    </>
  );
}

export default function RolesList({
  list,
  filters,
  modules,
  isVisible,
  onShow,
  onEdit,
  onCreate,
}) {
  const { roles, flags, meta, loading, stale, fetching, error, reload } = list;
  const { page, setPage, showAll, search } = filters;

  const removeRole = useDeleteRole();

  const { mutate: deleteRole } = removeRole;
  const [pendingDelete, setPendingDelete] = useState(null);
  const askDelete = useCallback((role) => setPendingDelete(role), []);
  const cancelDelete = useCallback(() => setPendingDelete(null), []);
  const confirmDelete = useCallback(() => {
    if (pendingDelete)
      deleteRole(pendingDelete.id, { onSettled: () => setPendingDelete(null) });
  }, [pendingDelete, deleteRole]);

  useEffect(() => {
    if (!meta || stale) return;
    const last = Math.max(meta.totalPages, 1);
    if (page > last) setPage(last, { replace: true });
  }, [meta, stale, page, setPage]);

  const topRef = useRef(null);
  const goToPage = useCallback(
    (p) => {
      setPage(p);
      const reduced = window.matchMedia?.(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      topRef.current?.scrollIntoView({
        block: "start",
        behavior: reduced ? "auto" : "smooth",
      });
    },
    [setPage],
  );

  const showPagination = !showAll && meta && roles.length > 0;

  return (
    <>
      <div className="space-y-6">
        <div ref={topRef} className="sticky top-4 z-20">
          <RolesToolbar filters={filters} busy={fetching || filters.pending} />
        </div>

        <p
          aria-live="polite"
          className="mb-5 text-sm font-medium text-ink-secondary"
        >
          <StatusText
            loading={loading}
            roles={roles}
            meta={meta}
            search={search}
          />
        </p>

        {removeRole.isError && (
          <InfoBanner variant="error">{removeRole.error.message}</InfoBanner>
        )}

        {loading ? (
          <div role="status" aria-busy="true">
            <span className="sr-only">{tr("Loading roles")}</span>
            <Table>
              <TableHeader>
                <TableRow hoverable={false}>
                  <TableHead>{tr("Role")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableLoading rows={5} columns={1} />
              </TableBody>
            </Table>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-border bg-card px-5 py-16 text-center shadow-xl">
            <p className="m-0 text-sm font-medium text-ink">
              {tr("Couldn't load roles")}
            </p>
            <p className="mb-0 mt-1 text-xs text-ink-secondary">{error}</p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={reload}
            >
              {tr("Retry")}
            </Button>
          </div>
        ) : roles.length === 0 ? (
          <RolesEmptyState
            search={search}
            canCreate={!!flags.is_store}
            onClear={filters.clearSearch}
            onCreate={onCreate}
          />
        ) : (
          <RolesTable
            roles={roles}
            modules={modules}
            flags={flags}
            isVisible={isVisible}
            onShow={onShow}
            onEdit={onEdit}
            onDelete={askDelete}
            stale={stale}
          />
        )}

        <ConfirmDialog
          open={!!pendingDelete}
          title={tr("Delete role")}
          confirmLabel={tr("Delete role")}
          loading={removeRole.isPending}
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
        >
          {tr("Delete the")}{" "}
          <strong className="text-ink">{pendingDelete?.name}</strong>{" "}
          {tr("role? This can't be undone.")}
        </ConfirmDialog>

        {showPagination && (
          <RolesPagination
            page={meta.page}
            totalPages={Math.max(meta.totalPages, 1)}
            onChange={goToPage}
          />
        )}
      </div>
    </>
  );
}
