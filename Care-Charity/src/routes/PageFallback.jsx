import { tr } from "@/i18n";
export default function PageFallback() {
  return (
    <div role="status" className="grid min-h-screen place-items-center bg-canvas text-sm text-ink-secondary">
      {tr("Loading…")}
    </div>
  );
}
