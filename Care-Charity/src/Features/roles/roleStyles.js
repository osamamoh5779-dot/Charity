
export const TONES = {
  primary: {
    card: "border-primary/25 from-primary/15 via-card to-card",
    icon: "border-primary/30 from-primary/30 to-primary/5 text-primary-light shadow-primary/20",
    text: "text-primary-light",
  },
  teal: {
    card: "border-teal/25 from-teal/15 via-card to-card",
    icon: "border-teal/30 from-teal/30 to-teal/5 text-teal shadow-teal/20",
    text: "text-teal",
  },
  purple: {
    card: "border-indigo-500/25 from-indigo-500/15 via-card to-card",
    icon: "border-indigo-500/30 from-indigo-500/30 to-indigo-500/5 text-indigo-300 shadow-indigo-500/20",
    text: "text-indigo-300",
  },
  warning: {
    card: "border-warning/25 from-warning/15 via-card to-card",
    icon: "border-warning/30 from-warning/30 to-warning/5 text-warning shadow-warning/20",
    text: "text-warning",
  },
};

const READ_ONLY_ACTIONS = new Set(["view", "show"]);

 
export function accessLevel(module, enabled) {
  const granted = module.permissions.filter((p) => enabled.has(p.key));
  if (granted.length === 0) return { label: "No Access", variant: "neutral" };
  if (module.key === "other") {
    return granted.length === module.permissions.length
      ? { label: "Granted", variant: "success" }
      : { label: `${granted.length} Granted`, variant: "info" };
  }
  if (granted.length === module.permissions.length)
    return { label: module.permissions.length === 1 ? "Full View" : "Full Access", variant: "success" };
  if (granted.every((p) => READ_ONLY_ACTIONS.has(p.action))) return { label: "Read-Only", variant: "teal" };
  return { label: "Custom Access", variant: "info" };
}
