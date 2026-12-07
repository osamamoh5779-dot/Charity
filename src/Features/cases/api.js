import { api, unwrap } from "@/services/http";
import { mockCases } from "./mockData";

/**
 * ⚠️ الـ endpoints وأسماء الحقول هنا مفترضة. راجعها مع توثيق الباك إند.
 * كل التعديلات المطلوبة للربط في الملف ده.
 * البيانات التجريبية شغالة في dev بس. للربط الحقيقي حط VITE_CASES_API=true
 * (الـ build بتاع الإنتاج بيكلم السيرفر دايماً).
 */
export const USING_MOCK = import.meta.env.DEV && import.meta.env.VITE_CASES_API !== "true";

const URL = "/admin/cases";

export const mapCase = (raw) => ({
  id: raw.id,
  code: raw.code ?? `#${raw.id}`,
  title: raw.title ?? raw.name ?? "",
  category: raw.category ?? "",
  type: raw.type ?? "one_time",
  priority: raw.priority ?? "normal",
  status: raw.status ?? "pending",
  target: Number(raw.target_amount ?? 0),
  raised: Number(raw.collected_amount ?? 0),
  city: raw.city ?? "",
  description: raw.description ?? "",
  createdAt: raw.created_at ?? null,
});

const toBody = (v) => ({
  title: v.title.trim(),
  category: v.category,
  type: v.type,
  priority: v.priority,
  status: v.status,
  target_amount: Number(v.target),
  city: v.city.trim(),
  description: v.description.trim(),
});

function listParams({ search, status, category, priority, page, limit }) {
  const params = {};
  if (page) Object.assign(params, { page, limit });
  if (search) params.search = search;
  if (status !== "all") params.status = status;
  if (category !== "all") params.category = category;
  if (priority !== "all") params.priority = priority;
  return params;
}

export async function fetchCases(query, signal) {
  const params = listParams(query);
  const body = USING_MOCK
    ? await mockCases.list(params)
    : unwrap(await api.get(URL, { params, signal }));
  const meta = body?.meta;
  return {
    cases: (Array.isArray(body) ? body : (body?.data ?? [])).map(mapCase),
    meta: meta
      ? {
          total: meta.total,
          page: meta.current_page,
          perPage: meta.per_page,
          totalPages: meta.last_page ?? meta.total_pages,
          from: meta.from,
          to: meta.to,
        }
      : null,
  };
}

// للتصدير: كل النتائج بنفس الفلاتر من غير ترقيم
export const fetchAllCases = async (query, signal) =>
  (await fetchCases({ ...query, page: 0 }, signal)).cases;

export const fetchCaseStats = async (signal) =>
  USING_MOCK ? mockCases.stats() : unwrap(await api.get(`${URL}/stats`, { signal }));

export const saveCase = ({ id, values }) => {
  const body = toBody(values);
  if (USING_MOCK) return id ? mockCases.update(id, body) : mockCases.create(body);
  return id ? api.put(`${URL}/${id}`, body) : api.post(URL, body);
};

export const deleteCase = (id) => (USING_MOCK ? mockCases.remove(id) : api.delete(`${URL}/${id}`));
