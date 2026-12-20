import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Github,
  LayoutDashboard,
  Layers,
  Play,
  Plus,
  Server,
  Settings,
  Square,
  Star,
} from "../constants/icons";
import { useTranslation } from "react-i18next";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";

export type AppView = "dashboard" | "add" | "settings";

interface SidebarProps {
  view: AppView;
  onNavigate: (view: AppView) => void;
  hostsOnline: number;
  hostsTotal: number;
  runningCount: number;
  stoppedCount: number;
  favoritesCount: number;
  unreadCount: number;
  onOpenNotifications: () => void;
  onAddShortcut: () => void;
  /** Collapsed to an icon rail: labels and the system snapshot hide. */
  collapsed: boolean;
  onToggleCollapse: () => void;
}

/**
 * Desktop shell navigation (MailCheap pattern): brand, primary nav,
 * system snapshot and account-level actions in one rail. On smaller
 * screens the existing top Header carries navigation instead.
 */
export function Sidebar({
  view,
  onNavigate,
  hostsOnline,
  hostsTotal,
  runningCount,
  stoppedCount,
  favoritesCount,
  unreadCount,
  onOpenNotifications,
  onAddShortcut,
  collapsed,
  onToggleCollapse,
}: SidebarProps) {
  const { t } = useTranslation();

  const navItems = [
    { id: "dashboard" as AppView, label: t("header.dashboard"), Icon: LayoutDashboard },
    { id: "add" as AppView, label: t("header.shortcuts"), Icon: Layers },
    { id: "settings" as AppView, label: t("settings.title"), Icon: Settings },
  ];

  const systemRows = [
    { Icon: Server, label: t("overview.hosts"), value: `${hostsOnline}/${hostsTotal}` },
    { Icon: Play, label: t("overview.running"), value: String(runningCount) },
    { Icon: Square, label: t("overview.stopped"), value: String(stoppedCount) },
    { Icon: Star, label: t("overview.favorites"), value: String(favoritesCount) },
  ];

  return (
    <aside
      className={`hidden lg:flex fixed inset-y-0 left-0 z-40 flex-col border-r transition-[width] duration-200 ease-out ${
        collapsed ? "w-[4.5rem] px-2 py-4" : "w-64 p-4"
      }`}
      style={{
        borderColor: "var(--surface-line)",
        backgroundColor:
          "color-mix(in srgb, var(--color-card-background) 55%, var(--color-background))",
      }}
    >
      <button
        onClick={() => onNavigate("dashboard")}
        title={collapsed ? "DockerDash" : undefined}
        className={`flex items-center gap-3 rounded-xl py-1.5 text-left hover:brightness-110 transition cursor-pointer ${
          collapsed ? "justify-center px-0" : "px-2"
        }`}
      >
        <span
          className="p-2 rounded-xl shrink-0"
          style={{
            background:
              "linear-gradient(135deg, var(--color-primary), color-mix(in srgb, var(--color-primary) 55%, var(--color-background)))",
            boxShadow:
              "0 6px 16px -6px color-mix(in srgb, var(--color-primary) 55%, transparent)",
          }}
        >
          <img src="/dockericon.png" alt="" className="w-5 h-5" />
        </span>
        {!collapsed && (
          <span className="text-base font-bold tracking-tight" style={{ color: "var(--color-background-contrast)" }}>
            Docker<span style={{ color: "var(--color-primary)" }}>Dash</span>
          </span>
        )}
      </button>

      <nav aria-label="Principal" className="mt-6 flex flex-col gap-1">
        {navItems.map(({ id, label, Icon }) => {
          const active = view === id;
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              aria-current={active ? "page" : undefined}
              title={collapsed ? label : undefined}
              className={`flex items-center gap-2.5 rounded-full py-2 text-sm font-medium transition-colors cursor-pointer ${
                collapsed ? "justify-center px-0" : "px-3"
              } ${active ? "" : "text-slate-400 hover:text-white hover:bg-white/[0.04]"}`}
              style={
                active
                  ? {
                      color: "var(--color-primary)",
                      backgroundColor:
                        "color-mix(in srgb, var(--color-primary) 12%, transparent)",
                    }
                  : undefined
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && label}
            </button>
          );
        })}
      </nav>

      {!collapsed && (
        <>
          <h2 className="mt-8 px-3 text-[11px] font-medium" style={{ color: "var(--text-dim)" }}>
            {t("sidebar.system")}
          </h2>
          <ul className="mt-2 flex flex-col gap-1">
            {systemRows.map(({ Icon, label, value }) => (
              <li key={label} className="flex items-center gap-2.5 px-3 py-1.5 text-sm">
                <Icon className="w-4 h-4 shrink-0" style={{ color: "var(--text-dim)" }} />
                <span className="flex-1" style={{ color: "var(--text-dim)" }}>{label}</span>
                <span className="font-mono" style={{ color: "var(--color-background-contrast)" }}>
                  {value}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="flex-1" />

      <button
        onClick={onOpenNotifications}
        title={collapsed ? t("notifications.title") : undefined}
        className={`flex items-center gap-2.5 rounded-full py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-white/[0.04] transition-colors cursor-pointer ${
          collapsed ? "justify-center px-0" : "px-3"
        }`}
      >
        <Bell className="w-4 h-4 shrink-0" />
        {!collapsed && <span className="flex-1 text-left">{t("notifications.title")}</span>}
        {!collapsed && unreadCount > 0 && <Badge tone="danger">{unreadCount}</Badge>}
      </button>

      <Button onClick={onAddShortcut} className="mt-3 w-full" title={collapsed ? t("header.add") : undefined}>
        <Plus className="w-4 h-4" />
        {!collapsed && t("header.add")}
      </Button>

      <button
        onClick={onToggleCollapse}
        aria-expanded={!collapsed}
        title={collapsed ? t("sidebar.expand") : t("sidebar.collapse")}
        className={`mt-2 flex w-full items-center gap-2.5 rounded-full py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-white/[0.04] transition-colors cursor-pointer ${
          collapsed ? "justify-center px-0" : "px-3"
        }`}
      >
        {collapsed ? (
          <ChevronRight className="w-4 h-4 shrink-0" />
        ) : (
          <ChevronLeft className="w-4 h-4 shrink-0" />
        )}
        {!collapsed && t("sidebar.collapse")}
      </button>

      <a
        href="https://github.com/incari/docker-dash"
        target="_blank"
        rel="noopener noreferrer"
        title={collapsed ? "incari/docker-dash" : undefined}
        className={`mt-4 flex items-center gap-1.5 text-xs transition-colors hover:brightness-125 ${
          collapsed ? "justify-center px-0" : "px-3"
        }`}
        style={{ color: "var(--text-dim)" }}
      >
        <Github className="w-3.5 h-3.5" />
        {!collapsed && <span className="font-mono">incari/docker-dash</span>}
      </a>
    </aside>
  );
}
