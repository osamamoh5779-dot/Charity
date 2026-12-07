import { tr } from "@/i18n";
import { Layers } from "lucide-react";
import { ACTIONS, MODULE_META, getModuleIcon } from "./constants";

const humanize = (s) => s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

const ARABIC = /[\u0600-\u06FF]/;
// The API sometimes returns a module/screen name in Arabic even when English is active.
// Fall back to a readable English name built from the stable module key.
const localized = (text, key, language) =>
  language === "en" && ARABIC.test(text ?? "") ? humanize(key ?? text) : (text ?? humanize(key ?? ""));

const toPermission = (p) => ({
  id: p.id,
  key: p.name,
  action: p.display_name,
  label: tr(ACTIONS[p.display_name]?.label ?? humanize(p.display_name)),
  description: tr(ACTIONS[p.display_name]?.description ?? ""),
});

export function buildCatalog({ resources = [], custom = [] } = {}, language = "en") {
  const modules = resources.map((r) => ({
    key: r.module,
    label: localized(r.module_name, r.module, language),
    description: tr(MODULE_META[r.module]?.description ?? ""),
    scope: tr(MODULE_META[r.module]?.scope ?? ""),
    icon: getModuleIcon(r.module, r.module_name),
    permissions: r.permissions.map(toPermission),
  }));

  if (custom.length) {
    modules.push({
      key: "other",
      label: tr("Other"),
      description: tr("Standalone screens"),
      scope: tr("Standalone screens"),
      icon: Layers,
      permissions: custom.map((c) => ({ id: c.id, key: c.name, action: "custom", label: localized(c.label, c.name, language), description: "" })),
    });
  }
  return modules;
}

export const idsByKey = (modules) =>
  Object.fromEntries(modules.flatMap((m) => m.permissions.map((p) => [p.key, p.id])));

export const countPermissions = (modules) => modules.reduce((n, m) => n + m.permissions.length, 0);

export const CUSTOM_KEY = "other";

// The catalog merges standalone screens into an "other" module. The editor shows them on their own tab.
export function splitCatalog(modules) {
  return {
    resources: modules.filter((m) => m.key !== CUSTOM_KEY),
    custom: modules.find((m) => m.key === CUSTOM_KEY) ?? null,
  };
}

export const permissionKeys = (modules) => modules.flatMap((m) => m.permissions.map((p) => p.key));

export const moduleStatus = (granted, total) => (granted === 0 ? tr("None") : granted === total ? tr("Full") : `${granted}/${total}`);

// How much of each module (and of everything) a role has been granted.
export function summarizeModules(modules, keys) {
  const have = new Set(keys);
  const perModule = modules.map((module) => ({
    module,
    total: module.permissions.length,
    granted: module.permissions.filter((p) => have.has(p.key)).length,
  }));
  return {
    perModule,
    total: perModule.reduce((n, m) => n + m.total, 0),
    granted: perModule.reduce((n, m) => n + m.granted, 0),
  };
}
