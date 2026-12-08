import {
  LuLayoutDashboard,
  LuFolderOpen,
  LuHandCoins,
  LuUsers,
  LuTrendingUp,
  LuCreditCard,
  LuArrowLeftRight,
  LuBot,
  LuFileText,
  LuHistory,
  LuUserCog,
  LuSettings,
  LuShieldCheck,
  LuMapPin,
  LuHeartHandshake,
  LuHouse,  
} from "react-icons/lu";

export const themepage = "light";

 
export const sidebarItems = [
  {
    label: "Overview",
    path: "/overview",
    icon: LuLayoutDashboard,
    indicator: true,
  },
  {
    label: "Cases",
    path: "/cases",
    icon: LuFolderOpen,
  },
  {
    label: "Donations Review",
    path: "/donations-review",
    icon: LuHandCoins,
    badge: 48,
    badgeType: "warning",
  },
  {
    label: "Volunteers",
    path: "/volunteers",
    icon: LuUsers,
    badge: 19,
    badgeType: "success",
  },
  {
    label: "Impact",
    path: "/impact",
    icon: LuTrendingUp,
  },
  {
    label: "Payments",
    path: "/payments",
    icon: LuCreditCard,
  },
  {
    label: "Fund Transfers",
    path: "/fund-transfers",
    icon: LuArrowLeftRight,
  },
  {
    label: "AI Assistant",
    path: "/ai-assistant",
    icon: LuBot,
    indicator: true,
  },
  {
    label: "Reports",
    path: "/reports",
    icon: LuFileText,
  },
  {
    label: "Activity Log",
    path: "/activity-log",
    icon: LuHistory,
  },
  {
    label: "Users",
    path: "/users",
    icon: LuUserCog,
  },
  {
    label: "Roles & Permissions",
    path: "/roles",
    icon: LuShieldCheck,
  },
  {
    label: "Settings",
    path: "/settings",
    icon: LuSettings,
  },
];


const homeItem = { label: "Home", path: "/home", icon: LuHouse };

const newGroups = [
  {
    label: "Administration",
    icon: LuSettings,
    children: [
      { label: "Users", path: "/users" },
      { label: "Roles", path: "/roles" },
      { label: "Permissions", path: "/permissions" },
    ],
  },
  {
    label: "Locations",
    icon: LuMapPin,
    children: [
      { label: "Cities", path: "/locations/cities" },
      { label: "Regions", path: "/locations/regions" },
    ],
  },
  {
    label: "Case Management",
    icon: LuHeartHandshake,
    children: [
      { label: "Assistances", path: "/case-management/assistances" },
      { label: "Beneficiary Profiles", path: "/case-management/beneficiaries" },
      { label: "Case Categories", path: "/case-management/categories" },
    ],
  },
];


const movedToAdministration = ["/users", "/roles"];
const remainingItems = sidebarItems.filter(
  (item) => !movedToAdministration.includes(item.path),
);


export const sidebarSections = [
  {
    title: "General",
    items: [homeItem, ...newGroups, ...remainingItems],
  },
];
