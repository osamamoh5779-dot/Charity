import { tr } from "@/i18n";
import { useState } from "react";
import { UserPlus } from "lucide-react";

import Button from "@/Components/ui/Button";
import Checkbox from "@/Components/ui/Checkbox";
import InfoBanner from "@/Components/ui/InfoBanner";
import Input from "@/Components/ui/Input";
import Modal from "@/Components/ui/Modal";
import Select from "@/Components/ui/Select";
import Switch from "@/Components/ui/Switch";
import { cn } from "@/utils/cn";

import { ADMIN_TYPES, GENDERS, LOCALES, PASSWORD_MIN, TYPE_META, TYPE_ORDER } from "./constants";
import { useCreateUser, useUpdateUser, useUserFormOptions } from "./hooks/useUsers";

const FORM_ID = "user-form";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * فورم إضافة وتعديل مستخدم.
 *  - بدون user: إضافة. ومعاه user: تعديل (الباسورد اختياري).
 *  - onSaved(user, isNew) بيتنادى بعد النجاح.
 */
export default function AddUserModal({ user = null, onClose, onSaved }) {
  const isNew = !user;
  const { options, loading: optionsLoading, error: optionsError } = useUserFormOptions();
  const create = useCreateUser();
  const update = useUpdateUser();
  const mutation = isNew ? create : update;

  const [form, setForm] = useState(() => ({
    full_name: user?.name ?? "",
    type: user?.type ?? "admin",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    password: "",
    confirm_password: "",
    roles: (user?.roles ?? []).map((r) => r.id),
    active: user?.active ?? true,
    is_notify: user?.isNotify ?? true,
    locale: user?.locale ?? "en",
    gender: user?.gender ?? "",
    birth_date: user?.birthDate ?? "",
  }));
  const [errors, setErrors] = useState({});

  // الأنواع المسموح بيها (من السيرفر)، ولو النوع الحالي مش منهم ناخد أول واحد
  const fallbackTypes = TYPE_ORDER.map((value) => ({ value, label: TYPE_META[value].label }));
  const types = options?.types ?? (optionsError ? fallbackTypes : []);
  const type = types.length === 0 || types.some((t) => t.value === form.type) ? form.type : types[0].value;
  const isAdminType = ADMIN_TYPES.includes(type);

  const serverErrors = mutation.error?.fieldErrors;
  const fieldError = (f) => errors[f] ?? serverErrors?.[f]?.[0];
  const generalError = mutation.isError && !serverErrors ? mutation.error.message : "";

  const patch = (changes) => {
    setForm((f) => ({ ...f, ...changes }));
    setErrors((er) => {
      const next = { ...er };
      for (const k of Object.keys(changes)) delete next[k];
      return next;
    });
    if (mutation.isError) mutation.reset();
  };
  const onText = (field) => (e) => patch({ [field]: e.target.value });

  const toggleRole = (id, on) =>
    patch({ roles: on ? [...form.roles, id] : form.roles.filter((r) => r !== id) });

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    const email = form.email.trim();

    if (!form.full_name.trim()) errs.full_name = tr("Full name is required");
    if (!email) {
      if (isAdminType) errs.email = tr("Email is required for admin accounts");
    } else if (!EMAIL_RE.test(email)) errs.email = tr("Please enter a valid email");
    if (!form.phone.trim()) errs.phone = tr("Phone number is required");
    if (isNew || form.password) {
      if (form.password.length < PASSWORD_MIN) errs.password = tr("Use at least {n} characters", { n: PASSWORD_MIN });
      if (form.confirm_password !== form.password) errs.confirm_password = tr("Passwords do not match");
    }

    setErrors(errs);
    if (Object.keys(errs).length) return;

    const values = { ...form, type };
    const onSuccess = (saved) => onSaved?.(saved, isNew);
    if (isNew) create.mutate(values, { onSuccess });
    else update.mutate({ id: user.id, values }, { onSuccess });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isNew ? tr("Add New User") : tr("Edit User")}
      subtitle={isNew ? tr("Create an account and choose its type") : user.email || user.name}
      icon={UserPlus}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={mutation.isPending}>
            {tr("Cancel")}
          </Button>
          <Button type="submit" form={FORM_ID} loading={mutation.isPending}>
            {isNew ? tr("Add User") : tr("Save changes")}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={submit} noValidate className="space-y-5">
        {generalError && <InfoBanner variant="error">{generalError}</InfoBanner>}
        {optionsError && (
          <InfoBanner variant="warning">
            {tr("Couldn't load the form options. The default user types are shown and roles are unavailable.")}
          </InfoBanner>
        )}

        {/* Type */}
        <fieldset className="m-0 border-0 p-0">
          <legend className="mb-1.5 text-xs font-medium text-ink-secondary">
            {tr("User type")}{" "}<span className="ms-1 text-primary">*</span>
          </legend>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {types.map((t) => {
              const meta = TYPE_META[t.value];
              const Icon = meta?.icon;
              const selected = type === t.value;
              return (
                <label
                  key={t.value}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition",
                    selected ? "border-primary/40 bg-card-hover" : "border-transparent bg-canvas hover:border-border-light",
                  )}
                >
                  <input
                    type="radio"
                    name="type"
                    value={t.value}
                    checked={selected}
                    onChange={() => patch({ type: t.value })}
                    className="mt-1 h-4 w-4 shrink-0 accent-primary"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="text-sm font-semibold text-ink">{tr(meta?.label ?? t.label)}</span>
                    {meta && <p className="m-0 mt-0.5 text-xs leading-5 text-ink-secondary">{tr(meta.description)}</p>}
                  </div>
                  {Icon && <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-ink-secondary" />}
                </label>
              );
            })}
            {optionsLoading && types.length === 0 && (
              <p className="m-0 text-xs text-ink-secondary">{tr("Loading user types…")}</p>
            )}
          </div>
          {fieldError("type") && <p className="mt-1.5 text-[11px] text-danger">{fieldError("type")}</p>}
        </fieldset>

        {/* Roles (admin only) */}
        {type === "admin" && (
          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-1.5 text-xs font-medium text-ink-secondary">{tr("Roles")}</legend>
            {options?.roles?.length ? (
              <div className="grid gap-2 rounded-xl bg-canvas p-3 sm:grid-cols-2">
                {options.roles.map((r) => (
                  <Checkbox
                    key={r.value}
                    label={r.label}
                    checked={form.roles.includes(r.value)}
                    onChange={(e) => toggleRole(r.value, e.target.checked)}
                  />
                ))}
              </div>
            ) : (
              <p className="m-0 text-xs text-ink-secondary">
                {optionsLoading ? tr("Loading roles…") : tr("No roles available.")}
              </p>
            )}
            <p className="mb-0 mt-1.5 text-[11px] text-ink-muted">{tr("An admin can only access what their roles allow.")}</p>
            {fieldError("roles") && <p className="mt-1.5 text-[11px] text-danger">{fieldError("roles")}</p>}
          </fieldset>
        )}

        <Input
          label={tr("Full Name")}
          required
          name="full_name"
          value={form.full_name}
          onChange={onText("full_name")}
          placeholder={tr("e.g. Dr. Omar Farooq")}
          error={fieldError("full_name")}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label={tr("Email Address")}
            required={isAdminType}
            type="email"
            name="email"
            value={form.email}
            onChange={onText("email")}
            placeholder={tr("omar.farooq@wecare.org")}
            hint={isAdminType ? undefined : tr("Optional for volunteers and donors")}
            error={fieldError("email")}
          />
          <Input
            label={tr("Phone Number")}
            required
            type="tel"
            name="phone"
            value={form.phone}
            onChange={onText("phone")}
            placeholder="01012345678"
            error={fieldError("phone")}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label={tr("Password")}
            required={isNew}
            type="password"
            name="password"
            autoComplete="new-password"
            value={form.password}
            onChange={onText("password")}
            hint={isNew ? tr("At least {n} characters", { n: PASSWORD_MIN }) : tr("Leave empty to keep the current password")}
            error={fieldError("password")}
          />
          <Input
            label={tr("Confirm Password")}
            required={isNew}
            type="password"
            name="confirm_password"
            autoComplete="new-password"
            value={form.confirm_password}
            onChange={onText("confirm_password")}
            error={fieldError("confirm_password")}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <Select label={tr("Language")} name="locale" value={form.locale} onChange={onText("locale")} error={fieldError("locale")}>
            {LOCALES.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
          <Select label={tr("Gender")} name="gender" value={form.gender} onChange={onText("gender")} error={fieldError("gender")}>
            {GENDERS.map((o) => (
              <option key={o.value} value={o.value}>
                {tr(o.label)}
              </option>
            ))}
          </Select>
          <Input
            label={tr("Birth date")}
            type="date"
            name="birth_date"
            value={form.birth_date}
            onChange={onText("birth_date")}
            error={fieldError("birth_date")}
          />
        </div>

        <div className="flex flex-wrap gap-x-8 gap-y-3 rounded-xl bg-canvas p-3.5">
          <Switch label={tr("Account active")} checked={form.active} onChange={(e) => patch({ active: e.target.checked })} />
          <Switch
            label={tr("Send notifications")}
            checked={form.is_notify}
            onChange={(e) => patch({ is_notify: e.target.checked })}
          />
        </div>
      </form>
    </Modal>
  );
}
