import { tr } from "@/i18n";
import { useCallback, useMemo, useState } from "react";
import useFormState from "@/hooks/useFormState";
import { idsByKey, permissionKeys } from "../permissions";
import { useCreateRole, useUpdateRole } from "./useRoles";

const MAX_TEXT = 255;  
const SLUG_RE = /^[a-z0-9_]+$/;
const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");

const sameSet = (a, b) => a.size === b.size && [...a].every((k) => b.has(k));

 
export default function useRoleEditor(role, modules, template = null) {
  const isNew = !role;
  const create = useCreateRole();
  const update = useUpdateRole();
  const mutation = isNew ? create : update;

   
  const source = role ?? template;
  const [base] = useState(() => ({
    key: role?.key ?? "",
    name: role?.name ?? "",
    description: source?.description ?? "",
    surfaces: { web: source?.surfaces?.web ?? true, mobile: source?.surfaces?.mobile ?? true },
    permissions: new Set(source?.permissions ?? []),
  }));

  const { form, errors, setErrors, set, update: setField } = useFormState({
    key: base.key,
    name: base.name,
    description: base.description,
  });
  const [surfaces, setSurfaces] = useState(base.surfaces);
  const [enabled, setEnabled] = useState(base.permissions);
  const [slugEdited, setSlugEdited] = useState(false);

  const onNameChange = (e) => {
    set("name")(e);
    if (isNew && !slugEdited) setField("key", slugify(e.target.value));
  };
  const onKeyChange = (e) => {
    setSlugEdited(true);
    set("key")(e);
  };

  const setSurface = (surface, on) => {
    setSurfaces((v) => ({ ...v, [surface]: on }));
    setErrors((er) => ({ ...er, surfaces: undefined }));
  };

  const change = useCallback(
    (keys, on) =>
      setEnabled((prev) => {
        const next = new Set(prev);
        for (const k of keys) on ? next.add(k) : next.delete(k);
        return next;
      }),
    [],
  );

  const allKeys = useMemo(() => permissionKeys(modules), [modules]);
  const allOn = allKeys.length > 0 && allKeys.every((k) => enabled.has(k));
  const toggleAll = (on) => change(allKeys, on);

  const dirty =
    form.key !== base.key ||
    form.name !== base.name ||
    form.description !== base.description ||
    surfaces.web !== base.surfaces.web ||
    surfaces.mobile !== base.surfaces.mobile ||
    !sameSet(enabled, base.permissions);

  const submit = (onDone) => {
    const errs = {};
    if (isNew && !SLUG_RE.test(form.key)) errs.key = tr("Use lowercase letters, numbers and underscores only");
    if (!form.name.trim()) errs.name = tr("Display name is required");
    if (form.name.trim().length > MAX_TEXT) errs.name = tr("Display name can be at most {n} characters", { n: MAX_TEXT });
    if (form.description.trim().length > MAX_TEXT) errs.description = tr("Description can be at most {n} characters", { n: MAX_TEXT });
    if (!surfaces.web && !surfaces.mobile) errs.surfaces = tr("Choose at least one place users with this role can sign in");
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const details = { name: form.name.trim(), description: form.description.trim() };
     
    const idByKey = { ...idsByKey(modules), ...(role ?? template)?.permissionIds };
    const ids = [...enabled].filter((k) => idByKey[k] != null).map((k) => idByKey[k]);

    if (isNew) create.mutate({ key: form.key, ...details, ids, surfaces }, { onSuccess: onDone });
    else update.mutate({ role, ...details, ids, surfaces }, { onSuccess: onDone });
  };

  return {
    isNew,
    form,
    errors,
    surfaces,
    enabled,
    dirty,
    allOn,
    saving: mutation.isPending,
    serverErrors: mutation.error?.fieldErrors,
    error: mutation.isError && !mutation.error?.fieldErrors ? mutation.error.message : "",
    onNameChange,
    onKeyChange,
    setDescription: set("description"),
    setSurface,
    change,
    toggleAll,
    submit,
  };
}
