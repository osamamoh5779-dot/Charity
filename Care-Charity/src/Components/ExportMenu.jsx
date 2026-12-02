import { ChevronDown, Copy, Download, Eye, FileSpreadsheet, FileText, Printer } from "lucide-react";
import Button from "@/components/ui/Button";
import DropdownMenu from "@/components/ui/DropdownMenu";

function ExportTrigger(props) {
  return (
    <Button
      variant="secondary"
      leftIcon={<Download className="h-4 w-4" />}
      rightIcon={<ChevronDown className="h-4 w-4" />}
      {...props}
    >
      Export
    </Button>
  );
}

// Export (Print / Excel / Pdf / Copy) and Show/hide for a table. `visibility` comes from useColumnVisibility, `exporter` from useTableExport.
export default function ExportMenu({ visibility, exporter, disabled }) {
  const toggleable = visibility.all.filter((c) => !c.fixed);
  const lastVisible = toggleable.filter((c) => visibility.isVisible(c.key)).length === 1;

  const items = [
    { label: "Print", icon: Printer, onSelect: () => exporter.run("print") },
    { label: "Excel", icon: FileSpreadsheet, onSelect: () => exporter.run("excel") },
    { label: "Pdf", icon: FileText, onSelect: () => exporter.run("pdf") },
    { label: "Copy", icon: Copy, onSelect: () => exporter.run("copy") },
    {
      label: "Show/hide",
      icon: Eye,
      items: toggleable.map((c) => {
        const checked = visibility.isVisible(c.key);
        return { label: c.header, checked, keepOpen: true, disabled: checked && lastVisible, onSelect: () => visibility.toggle(c.key) };
      }),
    },
  ];

  const message = exporter.error || exporter.notice;
  return (
    <>
      {message && (
        <span role={exporter.error ? "alert" : "status"} className={exporter.error ? "text-xs text-rose-400" : "text-xs text-ink-secondary"}>
          {message}
        </span>
      )}
      <DropdownMenu label="Export" trigger={ExportTrigger} triggerProps={{ loading: exporter.pending, disabled }} items={items} />
    </>
  );
}
