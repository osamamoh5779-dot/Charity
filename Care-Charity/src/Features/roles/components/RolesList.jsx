import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import InfoBanner from "@/components/ui/InfoBanner";
import { useDeleteRole } from "../hooks/useRoles";
import { ROLE_ITEM, ROLE_LIST } from "../motion";
import RoleCard from "./RoleCard";
import RoleCardSkeleton from "./RoleCardSkeleton";
import RolesEmptyState from "./RolesEmptyState";
import RolesPagination from "./RolesPagination";
import RolesToolbar from "./RolesToolbar";

const count = (n) => n.toLocaleString("en-US");
const Num = ({ children }) => <span className="font-semibold text-ink tnum">{children}</span>;

function StatusText({ loading, roles, meta, search }) {
  if (loading) return "Loading roles…";
  const match = search ? ` matching “${search}”` : "";
  if (roles.length === 0) return search ? `No roles match “${search}”` : "No roles";

  const noun = (n) => (n === 1 ? "role" : "roles");
  if (!meta) {
    return (
      <>
        Showing all <Num>{count(roles.length)}</Num> {noun(roles.length)}
        {match}
      </>
    );
  }
  return (
    <>
      Showing <Num>{`${count(meta.from)}–${count(meta.to)}`}</Num> of <Num>{count(meta.total)}</Num> {noun(meta.total)}
      {match}
    </>
  );
}

export default function RolesList({ list, filters, modules, isVisible, onShow, onEdit, onCreate }) {
  const { roles, flags, meta, loading, stale, fetching, error, reload } = list;
  const { page, setPage, showAll, search } = filters;

  const removeRole = useDeleteRole();

  const { mutate: deleteRole } = removeRole;
  const [pendingDelete, setPendingDelete] = useState(null);
  const askDelete = useCallback((role) => setPendingDelete(role), []);
  const cancelDelete = useCallback(() => setPendingDelete(null), []);
  const confirmDelete = useCallback(() => {
    if (pendingDelete) deleteRole(pendingDelete.id, { onSettled: () => setPendingDelete(null) });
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
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      topRef.current?.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
    },
    [setPage],
  );

  const listKey = meta ? `page-${meta.page}-${meta.perPage}` : "all";
  const showPagination = !showAll && meta && roles.length > 0;

  return (
    <MotionConfig reducedMotion="user">
      <div className="space-y-6">
        <div ref={topRef} className="sticky top-4 z-20">
          <RolesToolbar filters={filters} busy={fetching || filters.pending} />
        </div>

        <p aria-live="polite" className="mb-5 text-sm font-medium text-ink-secondary">
          <StatusText loading={loading} roles={roles} meta={meta} search={search} />
        </p>

        {removeRole.isError && <InfoBanner variant="error">{removeRole.error.message}</InfoBanner>}

        {loading ? (
          <div className="space-y-5" role="status" aria-busy="true">
            <span className="sr-only">Loading roles</span>
            {Array.from({ length: 3 }, (_, i) => (
              <RoleCardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-border bg-card px-5 py-16 text-center shadow-xl">
            <p className="m-0 text-sm font-medium text-ink">Couldn't load roles</p>
            <p className="mb-0 mt-1 text-xs text-ink-secondary">{error}</p>
            <Button variant="secondary" size="sm" className="mt-4" onClick={reload}>
              Retry
            </Button>
          </div>
        ) : (
          <motion.div
            key={listKey}
            variants={ROLE_LIST}
            initial="hidden"
            animate="show"
            aria-busy={stale}
            className={cn("relative flex flex-col gap-5 transition-opacity", stale && "opacity-60")}
          >
            <AnimatePresence mode="popLayout">
              {roles.length === 0 ? (
                <RolesEmptyState
                  key="empty"
                  search={search}
                  canCreate={!!flags.is_store}
                  onClear={filters.clearSearch}
                  onCreate={onCreate}
                />
              ) : (
                roles.map((role) => (
                  <motion.div key={role.id} layout="position" variants={ROLE_ITEM}>
                    <RoleCard
                      role={role}
                      modules={modules}
                      flags={flags}
                      isVisible={isVisible}
                      onShow={onShow}
                      onEdit={onEdit}
                      onDelete={askDelete}
                    />
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </motion.div>
        )}

        <ConfirmDialog
          open={!!pendingDelete}
          title="Delete role"
          confirmLabel="Delete role"
          loading={removeRole.isPending}
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
        >
          Delete the <strong className="text-ink">{pendingDelete?.name}</strong> role? This can't be undone.
        </ConfirmDialog>

        {showPagination && <RolesPagination page={meta.page} totalPages={Math.max(meta.totalPages, 1)} onChange={goToPage} />}
      </div>
    </MotionConfig>
  );
}
