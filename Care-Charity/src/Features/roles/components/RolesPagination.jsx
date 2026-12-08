import { tr } from "@/i18n";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import Button from "@/components/ui/Button";
import { buildPageItems } from "../pagination";

export default function RolesPagination({ page, totalPages, onChange }) {
  return (
    <motion.nav
      aria-label={tr("Roles pagination")}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-between gap-3 pt-1 sm:flex-row"
    >
      <p className="m-0 text-xs text-ink-muted tnum">
        {tr("Page")}{" "}{page}{" "}{tr("of")}{" "}{totalPages}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<ChevronLeft aria-hidden="true" className="h-4 w-4 rtl:rotate-180" />}
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          {tr("Previous")}
        </Button>

        {buildPageItems(page, totalPages).map((item, i) =>
          item === "gap" ? (
            <span key={`gap-${i}`} aria-hidden="true" className="px-1 text-ink-muted">
              …
            </span>
          ) : (
            <Button
              key={item}
              size="sm"
              variant={item === page ? "primary" : "secondary"}
              aria-label={`${tr("Page")} ${item}`}
              aria-current={item === page ? "page" : undefined}
              className="min-w-8 tnum"
              onClick={() => item !== page && onChange(item)}
            >
              {item}
            </Button>
          ),
        )}

        <Button
          variant="secondary"
          size="sm"
          rightIcon={<ChevronRight aria-hidden="true" className="h-4 w-4 rtl:rotate-180" />}
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
        >
          {tr("Next")}
        </Button>
      </div>
    </motion.nav>
  );
}
