import {
  ChartColumn,
  FolderHeart,
  FolderKanban,
  Globe,
  HandCoins,
  HandHeart,
  HeartHandshake,
  Image as ImageIcon,
  Layers,
  MapPin,
  Receipt,
  ScrollText,
  Settings,
  Shield,
  ShieldCheck,
  ShieldUser,
  Smartphone,
  Tags,
  TrendingUp,
  Users,
} from "lucide-react";

export const ROLE_STYLES = {
  admin: { variant: "purple", icon: ShieldUser, iconClass: "text-primary-light" },
  volunteer: {
    variant: "success",
    icon: HandHeart,
    iconClass: "text-emerald-400",
    channel: { icon: Smartphone, label: "Volunteers use the mobile app, not the dashboard" },
  },
  donor: {
    variant: "warning",
    icon: HandCoins,
    iconClass: "text-amber-400",
    channel: { icon: Globe, label: "Donors use the donor portal, not the dashboard" },
  },
};
export const FALLBACK_ROLE_STYLE = { variant: "neutral", icon: Shield, iconClass: "text-ink-secondary" };

export const MODULE_META = {
  users: { scope: "Platform accounts", icon: Users, description: "Accounts and access" },
  roles: { scope: "Access control profiles", icon: ShieldCheck, description: "Roles and their permissions" },
  cases: { icon: FolderKanban, description: "Humanitarian assistance requests" },
  donations: { icon: Receipt, description: "Donations and receipts" },
  volunteers: { icon: HandHeart, description: "Volunteer roster" },
  impacts: { icon: TrendingUp, description: "Impact updates" },
  settings: { scope: "Global parameters", icon: Settings, description: "Organization settings" },
  activity_logs: { scope: "System audit stream", description: "System audit logs and operator event records" },
  case_assistances: { scope: "Beneficiary requests", description: "Beneficiary assistance requests and approval flows" },
  case_categories: { scope: "Aid classification", description: "Taxonomy and thematic classifications of cases" },
  charity_cases: { scope: "Family & emergency dossiers", description: "Field welfare files, aid packages, and case history" },
  cities: { scope: "Governorate registry", description: "Operational zones, governorates, and urban boundaries" },
  images: { scope: "Field photo proofs", description: "Field photo proofs, verified documentation, and media assets" },
  logs: { scope: "System diagnostics", description: "Diagnostics, background jobs, and system errors" },
  regions: { scope: "Sector distribution", description: "Regional operations hubs, branch districts, and centers" },
};
export const DEFAULT_MODULE_ICON = Layers;

const MODULE_ICON_RULES = [
  [/log|audit|activity/i, ScrollText],
  [/assistan/i, HeartHandshake],
  [/categor/i, Tags],
  [/case/i, FolderHeart],
  [/donat/i, Receipt],
  [/volunt/i, HandHeart],
  [/impact/i, TrendingUp],
  [/stat|report/i, ChartColumn],
  [/region/i, Globe],
  [/image|photo|media/i, ImageIcon],
  [/city|cities|area|location/i, MapPin],
  [/role/i, ShieldCheck],
  [/user/i, Users],
  [/setting/i, Settings],
];

export function getModuleIcon(key = "", name = "") {
  if (MODULE_META[key]?.icon) return MODULE_META[key].icon;
  const text = `${key} ${name}`;
  return MODULE_ICON_RULES.find(([pattern]) => pattern.test(text))?.[1] ?? DEFAULT_MODULE_ICON;
}

export const ACTIONS = {
  view: { label: "View list", description: "Open the list page" },
  show: { label: "View details", description: "Open a single record" },
  create: { label: "Create", description: "Add new records" },
  edit: { label: "Edit", description: "Change existing records" },
  status: { label: "Change status", description: "Activate or deactivate records" },
  delete: { label: "Delete", description: "Remove records" },
  restore: { label: "Restore", description: "Bring back deleted records" },
};

export const ROLE_LIMITS = [10, 25, 50, 100];
export const DEFAULT_LIMIT = 10;
export const SEARCH_DEBOUNCE_MS = 350;
