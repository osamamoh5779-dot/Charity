import { Heart, HandHeart, ShieldCheck, ShieldUser } from "lucide-react";

export const USER_LIMITS = [10, 25, 50, 100];
export const DEFAULT_LIMIT = 10;
export const SEARCH_DEBOUNCE_MS = 350;
export const PASSWORD_MIN = 8;

// أنواع المستخدمين حسب الـ API (type)
export const TYPE_ORDER = ["super_admin", "admin", "volunteer", "donor"];
export const ADMIN_TYPES = ["admin", "super_admin"];

export const TYPE_META = {
  super_admin: {
    label: "Super Admin",
    variant: "purple",
    icon: ShieldCheck,
    description: "Full access to every module and setting",
  },
  admin: {
    label: "Admin",
    variant: "info",
    icon: ShieldUser,
    description: "Dashboard access based on the roles you assign",
  },
  volunteer: {
    label: "Volunteer",
    variant: "teal",
    icon: HandHeart,
    description: "Field work and the mobile app",
  },
  donor: {
    label: "Donor",
    variant: "warning",
    icon: Heart,
    description: "Donations and receipts",
  },
};

export const typeLabel = (type) => TYPE_META[type]?.label ?? type ?? "";

export const TYPE_FILTERS = [
  { value: "all", label: "All types" },
  ...TYPE_ORDER.map((t) => ({ value: t, label: TYPE_META[t].label })),
];

export const STATUS_FILTERS = [
  { value: "all", label: "All statuses" },
  { value: "1", label: "Active" },
  { value: "0", label: "Inactive" },
];

export const TRASHED_FILTERS = [
  { value: "none", label: "Hide deleted" },
  { value: "with", label: "Include deleted" },
  { value: "only", label: "Deleted only" },
];

export const LOCALES = [
  { value: "en", label: "English" },
  { value: "ar", label: "العربية" },
];

export const GENDERS = [
  { value: "", label: "Not specified" },
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
];
