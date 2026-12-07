import { tr, locale } from "@/i18n";
const sameDay = (a, b) => a.toDateString() === b.toDateString();

export const formatTime = (d) => new Intl.DateTimeFormat(locale("en-US"), { hour: "2-digit", minute: "2-digit" }).format(d);

export function formatDay(d) {
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  return sameDay(d, now) ? tr("Today") : sameDay(d, yesterday) ? tr("Yesterday") : new Intl.DateTimeFormat(locale(), { day: "2-digit", month: "short" }).format(d);
}
