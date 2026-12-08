import { tr } from "@/i18n";
import Modal from "@/Components/ui/Modal";
import ProgressBar from "@/Components/ui/ProgressBar";
import { formatDate, money, percent } from "../columns";
import { CATEGORY_LABELS, PRIORITY_META, STATUS_META, TYPE_LABELS } from "../constants";

export default function CaseDetailsModal({ item, onClose }) {
  const details = [
    ["Status", tr(STATUS_META[item.status]?.label ?? item.status)],
    ["Priority", tr(PRIORITY_META[item.priority]?.label ?? item.priority)],
    ["Category", tr(CATEGORY_LABELS[item.category] ?? item.category)],
    ["Type", tr(TYPE_LABELS[item.type] ?? item.type)],
    ["City", item.city || "—"],
    ["Created", formatDate(item.createdAt)],
  ];

  return (
    <Modal open onClose={onClose} title={item.title} subtitle={item.code}>
      <ProgressBar value={percent(item)} label={tr("Funding progress")} showValue />
      <p className="mb-0 mt-2 text-sm text-ink-secondary tnum">
        {tr("{raised} raised of {target}. {left} remaining.", { raised: money(item.raised), target: money(item.target), left: money(Math.max(0, item.target - item.raised)) })}
      </p>
      <dl className="mt-5 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-ink-muted">{tr(label)}</dt>
            <dd className="m-0 mt-1 font-medium text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mb-0 mt-5 whitespace-pre-line text-sm leading-relaxed text-ink-soft" dir="auto">
        {item.description || tr("No description.")}
      </p>
    </Modal>
  );
}
