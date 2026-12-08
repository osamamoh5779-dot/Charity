import { tr } from "@/i18n";
const yesNo = (v) => tr(v ? "Yes" : "No");
export const SURFACE_COLUMN_KEYS = ["web", "mobile"];
export const ROLE_COLUMNS = [
  { key: "role", header: "Role", value: (r) => r.name },
  { key: "description", header: "Description", value: (r) => r.description },
  { key: "web", header: "Web dashboard", value: (r) => yesNo(r.surfaces?.web) },
  {
    key: "mobile",
    header: "Mobile app",
    value: (r) => yesNo(r.surfaces?.mobile),
  },
  { key: "users", header: "Users", value: (r) => r.users_count },
  {
    key: "permissions",
    header: "Permissions",
    value: (r) => r.permissions_count,
  },
];
