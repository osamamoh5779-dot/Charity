import { api, unwrap } from "@/services/http";
import { TYPE_ORDER, typeLabel } from "./constants";

const flag = (v) => (v == null ? true : Number(v) !== 0 && v !== false);

const toRole = (r) =>
  r && typeof r === "object"
    ? { id: r.id, key: r.name, name: r.display_name ?? r.name ?? String(r.id) }
    : { id: r, key: String(r), name: String(r) };

/**
 * بيحول المستخدم القادم من الـ API لشكل ثابت يستخدمه الـ UI.
 * لو اسم حقل مختلف في الـ response الحقيقي، عدله هنا بس.
 */
export function mapUser(raw) {
  return {
    id: raw.id,
    name: raw.full_name ?? raw.name ?? "",
    email: raw.email ?? "",
    phone: raw.phone ?? "",
    type: raw.type ?? "",
    active: flag(raw.active),
    deleted: Boolean(raw.deleted_at),
    avatar: raw.image ?? raw.image_url ?? raw.avatar ?? null,
    roles: (raw.roles ?? []).map(toRole),
    gender: raw.gender ?? "",
    birthDate: raw.birth_date ? String(raw.birth_date).slice(0, 10) : "",
    locale: raw.locale ?? "en",
    isNotify: raw.is_notify == null ? true : flag(raw.is_notify),
    createdAt: raw.created_at ?? null,
  };
}

function mapMeta(meta) {
  if (!meta) return null;
  return {
    total: meta.total ?? 0,
    page: meta.current_page ?? 1,
    perPage: meta.per_page,
    totalPages: meta.total_pages ?? meta.last_page ?? 1,
    from: meta.from ?? 0,
    to: meta.to ?? 0,
  };
}

export function usersListParams({
  search = "",
  type = "all",
  status = "all",
  trashed = "none",
  page = 1,
  limit = 10,
  all = false,
} = {}) {
  const params = { all_data: all ? 0 : 1 };
  if (!all) Object.assign(params, { page, limit });
  const q = search.trim();
  if (q) params.search = q;
  if (type !== "all") params.type = type;
  if (status !== "all") params.active = status;
  if (trashed !== "none") params.trashed = trashed;
  return params;
}

const rowsOf = (body) => (Array.isArray(body) ? body : (body?.data ?? body?.users ?? []));

export async function fetchUsers(query, signal) {
  const body = unwrap(await api.get("/admin/users", { params: usersListParams(query), signal }));
  return {
    users: rowsOf(body).map(mapUser),
    flags: (!Array.isArray(body) && body?.permissions) || {},
    meta: Array.isArray(body) ? null : mapMeta(body?.meta),
  };
}

// للتصدير: كل النتائج بنفس الفلاتر من غير ترقيم
export async function fetchAllUsers(query, signal) {
  const body = unwrap(await api.get("/admin/users", { params: usersListParams({ ...query, all: true }), signal }));
  return rowsOf(body).map(mapUser);
}

// مفيش endpoint للإحصائيات، فبنعد بطلب limit=1 ونقرأ meta.total
async function count(extra, signal) {
  const body = unwrap(
    await api.get("/admin/users", { params: { all_data: 1, page: 1, limit: 1, ...extra }, signal }),
  );
  return body?.meta?.total ?? rowsOf(body).length;
}

export async function fetchUserStats(signal) {
  const [total, active, admins, superAdmins, volunteers] = await Promise.all([
    count({}, signal),
    count({ active: 1 }, signal),
    count({ type: "admin" }, signal),
    count({ type: "super_admin" }, signal),
    count({ type: "volunteer" }, signal),
  ]);
  return { total, active, admins: admins + superAdmins, volunteers };
}

export async function fetchUser(id, signal) {
  const body = unwrap(await api.get(`/admin/users/${id}`, { signal }));
  return mapUser(body?.user ?? body);
}

// خيارات الفورم (الأنواع والأدوار). بتقبل مصفوفة أو object أو عناصر نصية
const toOption = (o) =>
  o && typeof o === "object"
    ? {
        value: o.value ?? o.id ?? o.key ?? o.name,
        label: o.label ?? o.display_name ?? o.name ?? String(o.value ?? o.id),
      }
    : { value: o, label: String(o) };

const toOptions = (v) =>
  Array.isArray(v)
    ? v.map(toOption)
    : v && typeof v === "object"
      ? Object.entries(v).map(([value, label]) => ({ value, label: String(label) }))
      : [];

export async function fetchFormOptions(signal) {
  const body = unwrap(await api.get("/admin/users/form-options", { signal })) ?? {};
  const types = toOptions(body.types).filter((t) => TYPE_ORDER.includes(t.value));
  return {
    types: types.length
      ? types
      : TYPE_ORDER.map((value) => ({ value, label: typeLabel(value) })),
    roles: toOptions(body.roles).map((r) => ({ ...r, value: Number(r.value) || r.value })),
  };
}

function toBody(v) {
  const body = {
    full_name: v.full_name.trim(),
    type: v.type,
    phone: v.phone.trim(),
    active: !!v.active,
    is_notify: !!v.is_notify,
    locale: v.locale,
  };
  if (v.email.trim()) body.email = v.email.trim();
  // الـ roles بتتحفظ للـ admin بس (حسب التوثيق)
  if (v.type === "admin") body.roles = v.roles;
  if (v.gender) body.gender = v.gender;
  if (v.birth_date) body.birth_date = v.birth_date;
  if (v.password) {
    body.password = v.password;
    body.confirm_password = v.confirm_password;
  }
  return body;
}

export async function createUser(values) {
  const res = await api.post("/admin/users", toBody(values));
  const body = unwrap(res);
  return mapUser(body?.user ?? body);
}

export async function updateUser({ id, values }) {
  const res = await api.put(`/admin/users/${id}`, toBody(values));
  const body = unwrap(res);
  return mapUser(body?.user ?? body);
}

export const toggleUserStatus = (id) => api.patch(`/admin/users/${id}/status`);
export const deleteUser = (id) => api.delete(`/admin/users/${id}`);
export const restoreUser = (id) => api.patch(`/admin/users/${id}/restore`);
