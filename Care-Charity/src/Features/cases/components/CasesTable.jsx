import { tr } from "@/i18n";
import { Eye, Pencil, Trash2 } from "lucide-react";
import Badge from "@/Components/ui/Badge";
import Button from "@/Components/ui/Button";
import IconButton from "@/Components/ui/IconButton";
import ProgressBar from "@/Components/ui/ProgressBar";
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
import { cn } from "@/utils/cn";
import { CASE_COLUMNS, formatDate, money, percent } from "../columns";
import { CATEGORY_LABELS, PRIORITY_META, STATUS_META, TYPE_LABELS } from "../constants";

const badge = (meta, value) => (
  <Badge variant={meta[value]?.variant} size="sm" dot>
    {tr(meta[value]?.label ?? value)}
  </Badge>
);

const CELLS = {
  case: (c) => (
    <div className="max-w-64">
      <b className="block truncate text-ink-strong" dir="auto">{c.title}</b>
      <small className="block truncate text-ink-muted">
        {c.code}
        {c.city && ` · ${c.city}`}
      </small>
    </div>
  ),
  category: (c) => tr(CATEGORY_LABELS[c.category] ?? c.category),
  type: (c) => <span className="whitespace-nowrap">{tr(TYPE_LABELS[c.type] ?? c.type)}</span>,
  priority: (c) => badge(PRIORITY_META, c.priority),
  funding: (c) => (
    <div className="w-44">
      <ProgressBar value={percent(c)} size="sm" color={percent(c) === 100 ? "success" : "primary"} />
      <small className="mt-1 block whitespace-nowrap text-ink-muted tnum">
        <bdi dir="auto">
          {c.raised.toLocaleString("en-US")} / {money(c.target)} ({percent(c)}%)
        </bdi>
      </small>
    </div>
  ),
  status: (c) => badge(STATUS_META, c.status),
  created: (c) => <span className="whitespace-nowrap text-ink-muted">{formatDate(c.createdAt)}</span>,
};

export default function CasesTable({ cases, loading, stale, error, onRetry, columns, onView, onEdit, onDelete }) {
  const shown = CASE_COLUMNS.filter((c) => columns.isVisible(c.key));
  const colSpan = shown.length + 1;

  return (
    <Table bare className="min-w-[960px]" containerClassName={cn("transition-opacity", stale && "opacity-60")}>
      <TableHeader>
        <tr>
          {shown.map((c) => (
            <TableHead key={c.key}>{tr(c.header)}</TableHead>
          ))}
          <TableHead align="end">{tr("Actions")}</TableHead>
        </tr>
      </TableHeader>
      <TableBody>
        {loading ? (
          <TableLoading rows={6} columns={colSpan} />
        ) : error ? (
          <TableEmpty colSpan={colSpan} title={tr("Couldn't load cases")} description={error}>
            <Button variant="secondary" size="sm" onClick={onRetry}>
              {tr("Retry")}
            </Button>
          </TableEmpty>
        ) : cases.length === 0 ? (
          <TableEmpty colSpan={colSpan} title={tr("No cases found")} description={tr("Try changing the search or the filters.")} />
        ) : (
          cases.map((item) => (
            <TableRow key={item.id}>
              {shown.map((c) => (
                <TableCell key={c.key}>{CELLS[c.key](item)}</TableCell>
              ))}
              <TableCell align="end">
                <div className="flex justify-end gap-1">
                  <IconButton icon={Eye} label={tr("View case")} onClick={() => onView(item)} />
                  <IconButton icon={Pencil} label={tr("Edit case")} onClick={() => onEdit(item)} />
                  <IconButton icon={Trash2} label={tr("Delete case")} variant="danger" onClick={() => onDelete(item)} />
                </div>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
