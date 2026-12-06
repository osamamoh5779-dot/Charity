import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";

import ExportMenu from "@/Components/ExportMenu";
import PageHeader from "@/Components/PageHeader";
import Button from "@/Components/ui/Button";
import ConfirmDialog from "@/Components/ui/ConfirmDialog";
import Modal from "@/Components/ui/Modal";
import { TablePagination } from "@/Components/ui/Table";
import useColumnVisibility from "@/hooks/useColumnVisibility";
import useTableExport from "@/hooks/useTableExport";
import { useToast } from "@/hooks/useToast";

import AddUserModal from "./AddNewMember";
import UsersStats from "./components/UsersStats";
import UsersTable from "./components/UsersTable";
import UsersToolbar from "./components/UsersToolbar";
import { USER_COLUMNS } from "./columns";
import useUserFilters from "./hooks/useUserFilters";
import useUsers, {
  useDeleteUser,
  useLoadAllUsers,
  useRestoreUser,
  useToggleUserStatus,
  useUser,
  useUserStats,
} from "./hooks/useUsers";

const count = (n) => n.toLocaleString("en-US");

// تحميل بيانات المستخدم كاملة قبل فتح فورم التعديل
function EditUserModal({ id, onClose, onSaved }) {
  const { user, loading, error, reload } = useUser(id);
  if (user) return <AddUserModal key={user.id} user={user} onClose={onClose} onSaved={onSaved} />;
  return (
    <Modal open onClose={onClose} title="Edit User" size="sm">
      {loading ? (
        <p className="m-0 text-sm text-ink-secondary" role="status">
          Loading user…
        </p>
      ) : (
        <div className="text-center">
          <p className="m-0 text-sm text-ink">Couldn't load this user</p>
          <p className="mb-0 mt-1 text-xs text-ink-secondary">{error}</p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={reload}>
            Retry
          </Button>
        </div>
      )}
    </Modal>
  );
}

export default function Users() {
  const toast = useToast();
  const filters = useUserFilters();
  const list = useUsers(filters.query);
  const { stats, loading: statsLoading } = useUserStats();

  const toggle = useToggleUserStatus();
  const restore = useRestoreUser();
  const remove = useDeleteUser();

  const [editor, setEditor] = useState(null); // null | { id: null } لإضافة | { id } لتعديل
  const [pendingDelete, setPendingDelete] = useState(null);
  const [busyId, setBusyId] = useState(null);

  // الصلاحيات من response القايمة. لو السيرفر مبعتش flags بنعرض الأزرار والسيرفر هو اللي بيرفض
  const flagsKnown = Object.keys(list.flags).length > 0;
  const can = (flag) => (flagsKnown ? list.flags[flag] === true : !list.loading);

  // التصدير: كل النتائج بنفس الفلاتر (من غير الترقيم)
  const { search, type, status, trashed } = filters.query;
  const exportQuery = useMemo(() => ({ search, type, status, trashed }), [search, type, status, trashed]);
  const loadAll = useLoadAllUsers(exportQuery);
  const visibility = useColumnVisibility(USER_COLUMNS);
  const exporter = useTableExport({
    filename: "users",
    title: "Users",
    columns: visibility.visible,
    load: loadAll,
  });

  // لو الصفحة بقت أكبر من عدد الصفحات (بعد حذف مثلاً) نرجع لآخر صفحة
  const { meta, stale } = list;
  const { page, setPage } = filters;
  useEffect(() => {
    if (!meta || stale) return;
    const last = Math.max(meta.totalPages, 1);
    if (page > last) setPage(last, { replace: true });
  }, [meta, stale, page, setPage]);

  const onToggle = (user) => {
    setBusyId(user.id);
    toggle.mutate(user.id, {
      onSuccess: () => toast.success(user.active ? "User deactivated" : "User activated", user.name),
      onError: (e) => toast.error("Couldn't change the status", e.message),
      onSettled: () => setBusyId(null),
    });
  };

  const onRestore = (user) => {
    setBusyId(user.id);
    restore.mutate(user.id, {
      onSuccess: () => toast.success("User restored", user.name),
      onError: (e) => toast.error("Couldn't restore the user", e.message),
      onSettled: () => setBusyId(null),
    });
  };

  const resetDelete = remove.reset;
  // ثابتة بين الـ renders عشان Modal وConfirmDialog ميعيدوش تركيز الـ focus
  const closeDelete = useCallback(() => {
    setPendingDelete(null);
    resetDelete();
  }, [resetDelete]);
  const confirmDelete = () => {
    if (!pendingDelete) return;
    remove.mutate(pendingDelete.id, {
      onSuccess: () => {
        toast.success("User deleted", pendingDelete.name);
        closeDelete();
      },
    });
  };

  const onSaved = (saved, isNew) => {
    toast.success(isNew ? "User created" : "User updated", saved?.name);
    setEditor(null);
  };

  const closeEditor = useCallback(() => setEditor(null), []);
  const lastPage = Math.max(meta?.totalPages ?? 1, 1);

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        breadcrumb={["System", "Users"]}
        title="Users"
        description="Manage system members and user accounts"
        actions={
          <>
            <ExportMenu visibility={visibility} exporter={exporter} disabled={list.loading || list.users.length === 0} />
            {can("is_store") && (
              <Button leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />} onClick={() => setEditor({ id: null })}>
                Add User
              </Button>
            )}
          </>
        }
      />

      <UsersStats stats={stats} loading={statsLoading} />

      <UsersToolbar filters={filters} />

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h2 className="m-0 font-bold text-ink">All Users</h2>
            <p aria-live="polite" className="mb-0 mt-1 text-xs text-ink-muted">
              {list.loading
                ? "Loading users…"
                : meta
                  ? `Showing ${count(meta.from)}–${count(meta.to)} of ${count(meta.total)} users`
                  : `${count(list.users.length)} users`}
            </p>
          </div>
        </div>

        <UsersTable
          users={list.users}
          loading={list.loading}
          stale={list.stale}
          error={list.error}
          onRetry={list.reload}
          isVisible={visibility.isVisible}
          can={can}
          busyId={busyId}
          onEdit={(u) => setEditor({ id: u.id })}
          onToggle={onToggle}
          onDelete={setPendingDelete}
          onRestore={onRestore}
        />

        {meta && list.users.length > 0 && (
          <TablePagination
            page={meta.page}
            lastPage={lastPage}
            total={meta.total}
            pageSize={meta.perPage}
            onChange={setPage}
            numbered
            bordered
            previousLabel="Previous"
            nextLabel="Next"
            summary={
              <span>
                Page {meta.page} of {lastPage}
              </span>
            }
          />
        )}
      </div>

      {editor &&
        (editor.id == null ? (
          <AddUserModal onClose={closeEditor} onSaved={onSaved} />
        ) : (
          <EditUserModal id={editor.id} onClose={closeEditor} onSaved={onSaved} />
        ))}

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete user"
        message="This user will be removed from the list. You can restore them later from the deleted users view."
        subject={pendingDelete?.name}
        confirmLabel="Delete user"
        loading={remove.isPending}
        error={remove.isError ? remove.error.message : ""}
        onConfirm={confirmDelete}
        onClose={closeDelete}
      />
    </div>
  );
}
