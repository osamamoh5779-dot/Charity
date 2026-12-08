import { tr } from "@/i18n";
import { moduleStatus } from "./permissions";

const yesNo = (v) => tr(v ? "Yes" : "No");

 
export const SURFACE_COLUMN_KEYS = ["web", "mobile"];

 
export const ROLE_COLUMNS = [
  { key: "role", header: "Role", value: (r) => r.name },
  { key: "description", header: "Description", value: (r) => r.description },
  { key: "web", header: "Web dashboard", value: (r) => yesNo(r.surfaces?.web) },
  { key: "mobile", header: "Mobile app", value: (r) => yesNo(r.surfaces?.mobile) },
  { key: "users", header: "Users", value: (r) => r.users_count },
  { key: "permissions", header: "Permissions", value: (r) => tr("{granted} of {total}", r.summary) },
  {
    key: "modules",
    header: "Modules",
    value: (r) => r.summary.perModule.map((m) => `${m.module.label}: ${moduleStatus(m.granted, m.total)}`).join("; "),
  },
];
