import { tr } from "@/i18n";
import { useState } from "react";
import { NavLink, useLocation } from "react-router";
import { ChevronsLeft, ChevronRight } from "lucide-react";
import { LuCircle } from "react-icons/lu";
import { sidebarSections } from "../../Data/Data";
import Logo from "./Logo";

const STORAGE_KEY = "we-care.sidebar-collapsed";

const readCollapsed = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
};

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const { pathname } = useLocation();


  const [openGroup, setOpenGroup] = useState(
    () =>
      sidebarSections
        .flatMap((s) => s.items)
        .find((i) => i.children?.some((c) => pathname.startsWith(c.path)))
        ?.label ?? null,
  );

  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
    } catch {
      /**/
    }
  };

  const toggleGroup = (label) => {
    if (collapsed) setCollapsed(false); 
    setOpenGroup((cur) => (cur === label && !collapsed ? null : label));
  };

  return (
    <aside
      aria-label={tr("Main navigation")}
      className={`sticky top-0 flex h-dvh shrink-0 select-none flex-col self-start overflow-hidden border-e border-border bg-sidebar transition-[width] duration-200 ${
        collapsed ? "w-18" : "w-64"
      }`}
    >
      <div
        className={`flex h-15 shrink-0 items-center border-b border-border ${
          collapsed ? "justify-center" : "justify-between px-4"
        }`}
      >
        {collapsed ? (
          
          <button
            type="button"
            onClick={toggle}
            aria-label={tr("Expand sidebar")}
            aria-expanded={false}
            className="cursor-pointer rounded-xl border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-primary"
          >
            <Logo size={40} />
          </button>
        ) : (
          <>
            <div className="flex min-w-0 items-center gap-3">
              <Logo size={40} />
              <div className="min-w-0 leading-tight">
                <h2 className="m-0 truncate text-base font-bold text-ink">
                  {tr("Care Charity")}
                </h2>
                <p className="m-0 truncate text-[10px] font-medium uppercase tracking-widest text-ink-secondary/70">
                  {tr("CHARITY OPERATIONS")}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={toggle}
              aria-label={tr("Collapse sidebar")}
              aria-expanded={true}
              className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-ink-secondary transition-colors hover:bg-white/10 hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"
            >
              <ChevronsLeft
                aria-hidden="true"
                className="h-5 w-5 rtl:rotate-180"
              />
            </button>
          </>
        )}
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden p-3">
        {sidebarSections.map((section) => (
          <div key={section.title} className="flex flex-col gap-1">
            {!collapsed && (
              <span className="px-3 pb-2 pt-3 text-xs font-medium uppercase tracking-wide text-ink-secondary/70">
                {tr(section.title)}
              </span>
            )}

            {section.items.map((item) => {
              const base =
                "flex h-11 w-full items-center rounded-lg text-sm font-medium transition-colors " +
                (collapsed ? "justify-center px-0" : "gap-3 px-3");

            
              if (!item.children) {
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    title={collapsed ? tr(item.label) : undefined}
                    aria-label={tr(item.label)}
                    className={({ isActive }) =>
                      `${base} no-underline ${
                        isActive
                          ? "bg-primary font-semibold text-white shadow-lg shadow-primary/40"
                          : "text-ink-secondary hover:bg-white/5 hover:text-ink"
                      }`
                    }
                  >
                    <item.icon
                      aria-hidden="true"
                      className="h-5 w-5 shrink-0"
                    />
                    {!collapsed && (
                      <span className="truncate">{tr(item.label)}</span>
                    )}
                  </NavLink>
                );
              }

              
              const isOpen = openGroup === item.label && !collapsed;
              const hasActiveChild = item.children.some((c) =>
                pathname.startsWith(c.path),
              );

              return (
                <div key={item.label}>
                  <button
                    type="button"
                    onClick={() => toggleGroup(item.label)}
                    aria-expanded={isOpen}
                    title={collapsed ? tr(item.label) : undefined}
                    className={`${base} cursor-pointer border-0 text-start ${
                      isOpen || hasActiveChild
                        ? "bg-white/10 font-semibold text-ink"
                        : "bg-transparent text-ink-secondary hover:bg-white/5 hover:text-ink"
                    }`}
                  >
                    <item.icon
                      aria-hidden="true"
                      className="h-5 w-5 shrink-0"
                    />
                    {!collapsed && (
                      <>
                        <span className="flex-1 truncate">
                          {tr(item.label)}
                        </span>
                        <ChevronRight
                          aria-hidden="true"
                          className={`h-4 w-4 shrink-0 opacity-70 transition-transform ${
                            isOpen ? "rotate-90" : "rtl:rotate-180"
                          }`}
                        />
                      </>
                    )}
                  </button>

                  {isOpen && (
                    <div className="mt-1 flex flex-col gap-1">
                      {item.children.map((child) => (
                        <NavLink
                          key={child.path}
                          to={child.path}
                          className={({ isActive }) =>
                            `flex h-11 items-center gap-3 rounded-lg px-3 text-sm no-underline transition-colors ${
                              isActive
                                ? "bg-primary font-semibold text-white shadow-lg shadow-primary/40"
                                : "text-ink-secondary hover:bg-white/5 hover:text-ink"
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              <LuCircle
                                aria-hidden="true"
                                className={`ms-1.5 h-2.5 w-2.5 shrink-0 ${
                                  isActive ? "text-white" : "opacity-70"
                                }`}
                              />
                              <span className="truncate">
                                {tr(child.label)}
                              </span>
                            </>
                          )}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
}
