import { tr, locale } from "@/i18n";
import { typeLabel } from "./constants";

export const formatDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString(locale(), { day: "2-digit", month: "short", year: "numeric" });
};

export const statusText = (u) => tr(u.deleted ? "Deleted" : u.active ? "Active" : "Inactive");

// key بيتحكم في الإظهار والإخفاء، وfixed معناها مش بتتخفي، وexport بيفصل عمود المستخدم لاسم وإيميل
export const USER_COLUMNS = [
  {
    key: "user",
    header: "User",
    fixed: true,
    export: [
      { header: "Name", value: (u) => u.name },
      { header: "Email", value: (u) => u.email },
    ],
  },
  { key: "phone", header: "Phone", value: (u) => u.phone },
  { key: "type", header: "Type", value: (u) => tr(typeLabel(u.type)) },
  { key: "roles", header: "Roles", value: (u) => u.roles.map((r) => r.name).join(", ") },
  { key: "status", header: "Status", value: statusText },
  { key: "joined", header: "Joined", value: (u) => formatDate(u.createdAt) },
];
