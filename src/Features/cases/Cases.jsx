import { tr } from "@/i18n";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";

import ExportMenu from "@/Components/ExportMenu";
import PageHeader from "@/Components/PageHeader";
import Button from "@/Components/ui/Button";
import ConfirmDialog from "@/Components/ui/ConfirmDialog";
import { TablePagination } from "@/Components/ui/Table";
import Tabs from "@/Components/ui/Tabs";
import useColumnVisibility from "@/hooks/useColumnVisibility";
import useTableExport from "@/hooks/useTableExport";
import { useToast } from "@/hooks/useToast";

import { CASE_COLUMNS } from "./columns";
import CaseDetailsModal from "./components/CaseDetailsModal";
import CaseFormModal from "./components/CaseFormModal";
import CasesStats from "./components/CasesStats";
import CasesTable from "./components/CasesTable";
import CasesToolbar from "./components/CasesToolbar";
import { STATUS_TABS } from "./constants";
import useCaseFilters from "./hooks/useCaseFilters";
import useCases, { useCaseStats, useDeleteCase, useLoadAllCases } from "./hooks/useCases";

export default function Cases() {
  const toast = useToast();
  const filters = useCaseFilters();
  const list = useCases(filters.query);
  const { stats, loading: statsLoading } = useCaseStats();
  const remove = useDeleteCase();

  const [viewing, setViewing] = useState(null);
  const [editor, setEditor] = useState(null); // null | { item: null } إضافة | { item } تعديل
  const [pendingDelete, setPendingDelete] = useState(null);

  const { search, status, category, priority, limit } = filters.query;
  const exportQuery = useMemo(
    () => ({ search, status, category, priority, limit }),
    [search, status, category, priority, limit],
  );
  const columns = useColumnVisibility(CASE_COLUMNS);
  const exporter = useTableExport({
    filename: "cases",
    title: tr("Cases"),
    columns: columns.visible,
    load: useLoadAllCases(exportQuery),
  });

  // لو الصفحة بقت فاضية بعد حذف نرجع لآخر صفحة
  const { meta, stale } = list;
  const { page, set } = filters;
  useEffect(() => {
    if (meta && !stale && page > meta.totalPages) set("page", meta.totalPages, { replace: true });
  }, [meta, stale, page, set]);

  const closeView = useCallback(() => setViewing(null), []);
  const closeEditor = useCallback(() => setEditor(null), []);
  const resetDelete = remove.reset;
  const closeDelete = useCallback(() => {
    setPendingDelete(null);
    resetDelete();
  }, [resetDelete]);

  const onSaved = (title, isNew) => {
    toast.success(tr(isNew ? "Case created" : "Case updated"), title);
    closeEditor();
  };

  const confirmDelete = () =>
    remove.mutate(pendingDelete.id, {
      onSuccess: () => {
        toast.success(tr("Case deleted"), pendingDelete.title);
        closeDelete();
      },
    });

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        breadcrumb={["Operations", "Cases"]}
        title={tr("Cases")}
        description={tr("Follow every case from review to full funding")}
        actions={
          <>
            <ExportMenu visibility={columns} exporter={exporter} disabled={list.loading || list.cases.length === 0} />
            <Button leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />} onClick={() => setEditor({ item: null })}>
              {tr("Add Case")}
            </Button>
          </>
        }
      />

      <CasesStats stats={stats} loading={statsLoading} />
      <Tabs items={STATUS_TABS.map((s) => ({ ...s, label: tr(s.label) }))} value={filters.status} onChange={(v) => set("status", v)} />
      <CasesToolbar filters={filters} />

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <p aria-live="polite" className="m-0 p-4 text-xs text-ink-muted">
          {list.loading
            ? tr("Loading cases…")
            : meta
              ? tr("Showing {from}–{to} of {total} cases", { from: meta.from, to: meta.to, total: meta.total })
              : tr("Cases: {count}", { count: list.cases.length })}
        </p>
        <CasesTable
          cases={list.cases}
          loading={list.loading}
          stale={list.stale}
          error={list.error}
          onRetry={list.reload}
          columns={columns}
          onView={setViewing}
          onEdit={(item) => setEditor({ item })}
          onDelete={setPendingDelete}
        />
        {meta && list.cases.length > 0 && (
          <TablePagination
            page={meta.page}
            lastPage={meta.totalPages}
            onChange={(p) => set("page", p > 1 ? p : null)}
            numbered
            bordered
            previousLabel={tr("Previous")}
            nextLabel={tr("Next")}
            summary={<span>{tr("Page {page} of {last}", { page: meta.page, last: meta.totalPages })}</span>}
          />
        )}
      </div>

      {viewing && <CaseDetailsModal item={viewing} onClose={closeView} />}
      {editor && <CaseFormModal item={editor.item} onClose={closeEditor} onSaved={onSaved} />}
      <ConfirmDialog
        open={!!pendingDelete}
        title={tr("Delete case")}
        message={tr("This case will be removed from the list.")}
        subject={pendingDelete?.title}
        confirmLabel={tr("Delete case")}
        loading={remove.isPending}
        error={remove.isError ? remove.error.message : ""}
        onConfirm={confirmDelete}
        onClose={closeDelete}
      />
    </div>
  );
}
