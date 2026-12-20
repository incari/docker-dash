import {
  Bell,
  Download,
  LayoutDashboard,
  Layers,
  Edit3,
  Plus,
  Settings,
} from "../constants/icons";
import { useTranslation } from "react-i18next";
import { ViewSelector } from "./ViewSelector";
import { SearchInput } from "./SearchInput";
import { Badge } from "./ui/Badge";
import type { ViewMode, MobileColumns } from "../types";

interface HeaderProps {
  view: "dashboard" | "add" | "settings";
  setView: (view: "dashboard" | "add" | "settings") => void;
  showInstallPrompt: boolean;
  handleInstallClick: () => void;
  isEditMode: boolean;
  setIsEditMode: (mode: boolean) => void;
  viewMode: ViewMode;
  mobileColumns: MobileColumns;
  onViewModeChange: (mode: ViewMode) => void;
  onMobileColumnsChange: (columns: MobileColumns) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  /** Opens the shortcut form, from whichever page is showing. */
  onAddShortcut: () => void;
  /** Below lg there is no sidebar bell, so the header carries it. */
  unreadCount: number;
  onOpenNotifications: () => void;
}

export function Header({
  view,
  setView,
  showInstallPrompt,
  handleInstallClick,
  isEditMode,
  setIsEditMode,
  viewMode,
  mobileColumns,
  onViewModeChange,
  onMobileColumnsChange,
  searchQuery,
  onSearchChange,
  onAddShortcut,
  unreadCount,
  onOpenNotifications,
}: HeaderProps) {
  const { t } = useTranslation();

  return (
    <header
      className="border-b sticky top-0 z-50"
      style={{
        borderColor: "var(--surface-line)",
        backgroundColor: "color-mix(in srgb, var(--color-background) 82%, transparent)",
        backdropFilter: "blur(14px) saturate(1.3)",
        WebkitBackdropFilter: "blur(14px) saturate(1.3)",
      }}
    >
      {/* From lg up the side groups grow from a zero basis, so they always claim
          the same width and the search stays centred even though the right group
          only renders the view controls on the dashboard; min-w-fit keeps that
          growth from squeezing either group below its own content. Narrower than
          lg the groups stay shrink-0 and the search takes what is left over —
          reserving half the row for a couple of icons would leave nothing to
          type in. */}
      <div className="container mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center gap-2 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-4 shrink-0 lg:hidden">
          <button
            onClick={() => setView("dashboard")}
            className="hidden sm:flex items-center gap-2 sm:gap-3 hover:opacity-80 transition-opacity cursor-pointer shrink-0"
          >
            <div
              className="p-1.5 sm:p-2 rounded-xl shrink-0"
              style={{
                background:
                  "linear-gradient(135deg, var(--color-primary), color-mix(in srgb, var(--color-primary) 55%, var(--color-background)))",
                boxShadow:
                  "0 6px 16px -6px color-mix(in srgb, var(--color-primary) 55%, transparent)",
              }}
            >
              <img
                src="/dockericon.png"
                alt="DockerDash"
                className="w-4 h-4 sm:w-5 sm:h-5 shrink-0"
              />
            </div>
            {/* The brand button gives way on a phone: with the bell, settings
                and add buttons the row would squeeze the search shut, and the
                Panel icon next to it already navigates to the dashboard. */}
            <h1 className="hidden sm:block text-sm sm:text-base md:text-xl font-bold tracking-tight text-white whitespace-nowrap">
              Docker<span style={{ color: "var(--color-primary)" }}>Dash</span>
            </h1>
          </button>
          <button
            onClick={() => setView("dashboard")}
            aria-label={t("header.dashboard")}
            aria-current={view === "dashboard" ? "page" : undefined}
            className={`flex items-center justify-center min-w-10 min-h-10 gap-1 sm:gap-2 text-xs sm:text-sm font-medium transition-colors px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg whitespace-nowrap ${
              view === "dashboard"
                ? ""
                : "text-slate-400 hover:text-white hover:bg-slate-800"
            }`}
            style={
              view === "dashboard"
                ? {
                    color: "var(--color-primary)",
                    backgroundColor:
                      "color-mix(in srgb, var(--color-primary) 12%, transparent)",
                  }
                : undefined
            }
          >
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">{t("header.dashboard")}</span>
          </button>
          <button
            onClick={() => setView("add")}
            aria-label={t("header.shortcuts")}
            aria-current={view === "add" ? "page" : undefined}
            className={`flex items-center justify-center min-w-10 min-h-10 gap-1 sm:gap-2 text-xs sm:text-sm font-medium transition-colors px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg whitespace-nowrap ${
              view === "add"
                ? ""
                : "text-slate-400 hover:text-white hover:bg-slate-800"
            }`}
            style={
              view === "add"
                ? {
                    color: "var(--color-primary)",
                    backgroundColor:
                      "color-mix(in srgb, var(--color-primary) 12%, transparent)",
                  }
                : undefined
            }
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">{t("header.shortcuts")}</span>
          </button>
        </div>
        {/* Filtering is disabled while reordering: the drag lists hold their own
            state, so a filtered subset would compute wrong drop positions. */}
        <SearchInput
          value={searchQuery}
          onChange={onSearchChange}
          disabled={isEditMode}
        />

        <div className="flex items-center justify-end gap-1 sm:gap-2 md:gap-4 shrink-0 lg:grow lg:basis-0 lg:min-w-fit">
          {showInstallPrompt && (
            <button
              onClick={handleInstallClick}
              className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm font-medium transition-colors px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-green-600 hover:bg-green-500 text-white"
              title={t("header.install")}
            >
              <Download className="w-4 h-4" />
              <span className="hidden md:inline">{t("common.install")}</span>
            </button>
          )}
          <button
            onClick={onOpenNotifications}
            aria-label={t("notifications.title")}
            title={t("notifications.title")}
            className="relative flex items-center justify-center min-w-10 min-h-10 p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer lg:hidden focus-visible:ring-2 focus-visible:ring-(--color-primary)"
          >
            <Bell className="w-4 h-4 shrink-0" />
            {unreadCount > 0 && (
              <Badge tone="danger" className="absolute -top-1 -right-1 px-1.5">
                {unreadCount}
              </Badge>
            )}
          </button>
          <button
            onClick={() => setView("settings")}
            aria-label={t("settings.title")}
            aria-current={view === "settings" ? "page" : undefined}
            title={t("settings.title")}
            className={`flex items-center justify-center min-w-10 min-h-10 p-2 rounded-full transition-colors cursor-pointer lg:hidden ${
              view === "settings"
                ? ""
                : "text-slate-400 hover:text-white hover:bg-slate-800"
            }`}
            style={
              view === "settings"
                ? {
                    color: "var(--color-primary)",
                    backgroundColor:
                      "color-mix(in srgb, var(--color-primary) 12%, transparent)",
                  }
                : undefined
            }
          >
            <Settings className="w-4 h-4 shrink-0" />
          </button>
          <button
            onClick={onAddShortcut}
            disabled={isEditMode}
            aria-label={t("header.addShortcut")}
            title={t("header.addShortcut")}
            className="flex items-center justify-center min-w-10 min-h-10 gap-1 sm:gap-2 text-xs sm:text-sm font-semibold transition px-2 sm:px-3 py-1.5 sm:py-2 rounded-full whitespace-nowrap hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed lg:hidden"
            style={{
              backgroundColor: "var(--color-primary)",
              color: "var(--color-primary-contrast)",
            }}
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="hidden md:inline">{t("header.add")}</span>
          </button>
          {view === "dashboard" && (
            <ViewSelector
              viewMode={viewMode}
              mobileColumns={mobileColumns}
              onViewModeChange={onViewModeChange}
              onMobileColumnsChange={onMobileColumnsChange}
            />
          )}
          {/* Always available: reordering is the way to modify the Panel
              cards, so it must not depend on already being on the Panel.
              From another view it enables edit mode and navigates there. */}
          <button
            onClick={() => {
              if (isEditMode) {
                setIsEditMode(false);
                return;
              }
              setIsEditMode(true);
              if (view !== "dashboard") setView("dashboard");
            }}
            aria-pressed={isEditMode}
            className={`flex items-center gap-1 sm:gap-2 text-xs sm:text-sm font-medium transition-colors px-2 sm:px-3 py-1.5 sm:py-2 min-h-9 rounded-lg whitespace-nowrap ${
              isEditMode
                ? "text-green-400 bg-green-500/10"
                : "text-slate-400 hover:text-white hover:bg-slate-800"
            }`}
            title={
              isEditMode
                ? t("header.doneReordering")
                : t("header.reorderDashboard")
            }
          >
            <Edit3 className="w-4 h-4 shrink-0" />
            <span className="hidden lg:inline">
              {isEditMode ? t("common.done") : t("header.reorder")}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
