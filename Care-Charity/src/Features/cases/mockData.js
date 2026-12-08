import { tr } from "@/i18n";
// بيانات تجريبية (كلها خيالية). بتشتغل في وضع التطوير بس لحد ما الـ API يتربط
const SEED = [
  ["Kidney dialysis sessions", "medical", "recurring", "urgent", "active", 36000, 21500, "Cairo"],
  ["School fees for three siblings", "education", "one_time", "high", "active", 12000, 4800, "Giza"],
  ["Monthly food box for a widow", "food", "recurring", "normal", "active", 9600, 7200, "Fayoum"],
  ["Roof repair before winter", "housing", "one_time", "urgent", "pending", 28000, 0, "Minya"],
  ["Orphan sponsorship", "orphans", "recurring", "high", "active", 18000, 18000, "Sohag"],
  ["Cardiac surgery", "medical", "one_time", "urgent", "active", 95000, 61200, "Alexandria"],
  ["University books and transport", "education", "one_time", "normal", "completed", 6000, 6000, "Tanta"],
  ["Ramadan food supplies", "food", "one_time", "normal", "completed", 3500, 3500, "Aswan"],
  ["Rent arrears support", "housing", "one_time", "high", "rejected", 15000, 0, "Cairo"],
  ["Hearing aid for a child", "medical", "one_time", "high", "pending", 14000, 0, "Mansoura"],
  ["Winter blankets and clothes", "orphans", "one_time", "normal", "active", 8000, 2300, "Beni Suef"],
  ["Insulin supply", "medical", "recurring", "high", "active", 7200, 3100, "Qena"],
];

let rows = SEED.map(([title, category, type, priority, status, target_amount, collected_amount, city], i) => ({
  id: i + 1,
  code: `CS-${1001 + i}`,
  title,
  category,
  type,
  priority,
  status,
  target_amount,
  collected_amount,
  city,
  description: "Sample description. Replace with the real case details from the field report.",
  created_at: new Date(Date.UTC(2026, 10, 28 - i * 2)).toISOString(),
}));

// ترجمة عرض البيانات التجريبية فقط
const localized = (c) => ({ ...c, title: tr(c.title), city: tr(c.city), description: tr(c.description) });

const wait = () => new Promise((r) => setTimeout(r, 300));

function filtered({ search, category, priority }) {
  const q = (search ?? "").toLowerCase();
  return rows.filter(
    (c) =>
      (!q || `${c.code} ${c.title} ${c.city}`.toLowerCase().includes(q)) &&
      (!category || c.category === category) &&
      (!priority || c.priority === priority),
  );
}

export const mockCases = {
  async list(params) {
    await wait();
    const all = filtered(params).filter((c) => !params.status || c.status === params.status);
    if (!params.page) return { data: all.map(localized) };
    const { page, limit } = params;
    return {
      data: all.slice((page - 1) * limit, page * limit).map(localized),
      meta: {
        total: all.length,
        current_page: page,
        per_page: limit,
        last_page: Math.max(1, Math.ceil(all.length / limit)),
        from: all.length ? (page - 1) * limit + 1 : 0,
        to: Math.min(page * limit, all.length),
      },
    };
  },
  async stats() {
    await wait();
    return {
      total: rows.length,
      active: rows.filter((c) => c.status === "active").length,
      pending: rows.filter((c) => c.status === "pending").length,
      collected: rows.reduce((n, c) => n + c.collected_amount, 0),
    };
  },
  async create(body) {
    await wait();
    const id = Math.max(0, ...rows.map((c) => c.id)) + 1;
    rows = [{ ...body, id, code: `CS-${1000 + id}`, collected_amount: 0, created_at: new Date().toISOString() }, ...rows];
  },
  async update(id, body) {
    await wait();
    rows = rows.map((c) => (c.id === id ? { ...c, ...body } : c));
  },
  async remove(id) {
    await wait();
    rows = rows.filter((c) => c.id !== id);
  },
};
