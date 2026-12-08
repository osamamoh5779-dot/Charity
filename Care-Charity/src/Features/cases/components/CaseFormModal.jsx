import { tr } from "@/i18n";
import Button from "@/Components/ui/Button";
import InfoBanner from "@/Components/ui/InfoBanner";
import Input from "@/Components/ui/Input";
import Modal from "@/Components/ui/Modal";
import Select from "@/Components/ui/Select";
import TextArea from "@/Components/ui/TextArea";
import useFormState from "@/hooks/useFormState";
import { CATEGORY_LABELS, PRIORITY_META, STATUS_META, TYPE_LABELS, toOptions } from "../constants";
import { useSaveCase } from "../hooks/useCases";

const EMPTY = {
  title: "",
  category: "medical",
  type: "one_time",
  priority: "normal",
  status: "pending",
  target: "",
  city: "",
  description: "",
};

const SELECTS = [
  ["category", "Category", CATEGORY_LABELS],
  ["type", "Assistance type", TYPE_LABELS],
  ["priority", "Priority", PRIORITY_META],
  ["status", "Status", STATUS_META],
];

export default function CaseFormModal({ item, onClose, onSaved }) {
  const { form, errors, setErrors, set } = useFormState(item ? { ...item, target: String(item.target) } : EMPTY);
  const save = useSaveCase();
  // أخطاء الـ 422 من السيرفر (target_amount عندنا اسمه target)
  const server = save.error?.fieldErrors ?? {};
  const errorOf = (field, apiField = field) => errors[field] ?? server[apiField]?.[0];

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.title.trim()) next.title = tr("Title is required");
    if (!(Number(form.target) > 0)) next.target = tr("Enter an amount greater than zero");
    setErrors(next);
    if (Object.keys(next).length) return;
    save.mutate({ id: item?.id, values: form }, { onSuccess: () => onSaved(form.title.trim(), !item) });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={item ? tr("Edit case") : tr("Add case")}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {tr("Cancel")}
          </Button>
          <Button type="submit" form="case-form" loading={save.isPending}>
            {item ? tr("Save changes") : tr("Create case")}
          </Button>
        </>
      }
    >
      <form id="case-form" noValidate onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        {save.isError && (
          <InfoBanner variant="error" className="sm:col-span-2">
            {save.error.message}
          </InfoBanner>
        )}
        <Input label={tr("Title")} required dir="auto" wrapperClassName="sm:col-span-2" value={form.title} onChange={set("title")} error={errorOf("title")} />
        {SELECTS.map(([field, label, map]) => (
          <Select key={field} label={tr(label)} value={form[field]} onChange={set(field)} error={errorOf(field)}>
            {toOptions(map).map((o) => (
              <option key={o.value} value={o.value}>
                {tr(o.label)}
              </option>
            ))}
          </Select>
        ))}
        <Input label={tr("Target amount (EGP)")} required type="number" min="1" value={form.target} onChange={set("target")} error={errorOf("target", "target_amount")} />
        <Input label={tr("City")} dir="auto" value={form.city} onChange={set("city")} error={errorOf("city")} />
        <TextArea label={tr("Description")} rows={4} dir="auto" wrapperClassName="sm:col-span-2" value={form.description} onChange={set("description")} error={errorOf("description")} />
      </form>
    </Modal>
  );
}
