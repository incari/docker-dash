import React, { useState, useMemo, useEffect } from "react";
import {
  Settings,
  Eye,
  Trash2,
  Play,
  Square,
  RefreshCw,
  Star,
  GripVertical,
  MoreVertical,
} from "../constants/icons";
import { useTranslation } from "react-i18next";
import type { ShortcutCardProps } from "../types";
import { CardShell } from "./CardShell";
import {
  getLinkIcon,
  renderShortcutIcon,
  renderContainerStatus,
  getShortcutLink,
} from "../utils/cardHelpers";

interface ExtendedShortcutCardProps extends ShortcutCardProps {
  dragHandleProps?: Record<string, unknown>;
  isDragging?: boolean;
  isOver?: boolean;
}

/**
 * Shortcut card component displaying a single shortcut
 * Memoized to prevent unnecessary re-renders
 */
export const ShortcutCard: React.FC<ExtendedShortcutCardProps> = React.memo(({
  shortcut,
  container,
  tailscaleIP,
  onEdit,
  onDelete,
  onStart,
  onStop,
  onRestart,
  onSelect,
  onToggleFavorite,
  dragHandleProps,
  isEditMode,
  alwaysShowStar,
  isOver,
  hostOffline,
}) => {
  const { t } = useTranslation();
  const [showMenu, setShowMenu] = useState(false);

  // The menu could only be closed by clicking its backdrop.
  useEffect(() => {
    if (!showMenu) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowMenu(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [showMenu]);

  // Memoize derived state
  const isRunning = useMemo(() => container?.state === "running", [container?.state]);
  const showStar = useMemo(() => isEditMode || alwaysShowStar, [isEditMode, alwaysShowStar]);

  // Memoize link calculation (expensive operation)
  const { link, subtitle } = useMemo(
    () => getShortcutLink(shortcut, container, tailscaleIP, 40),
    [shortcut, container, tailscaleIP],
  );

  return (
    <CardShell
      link={link}
      linkLabel={t("shortcuts.openShortcut", { name: shortcut.display_name })}
      isEditMode={isEditMode}
      isOver={isOver}
      dragHandleProps={dragHandleProps}
      // With the menu open the whole card is raised above its siblings. The
      // menu is z-50 but lives inside .card-actions (z-20), and every other card
      // has a .card-actions at the same z-20 - so cards later in the DOM painted
      // their star and kebab on top of the open menu.
      className={`rounded-2xl sm:rounded-3xl h-full flex flex-col ${
        showMenu ? "overflow-visible z-50" : "overflow-hidden"
      }`}
    >
      {/* One layout for every width. On a phone the icon and the actions share
          the top row and the text drops below it; from sm up all three sit in
          one row. Every icon is in the flow - the old phone layout painted the
          icon as a watermark behind the title and had no actions at all. */}
      <div className="grid grid-cols-[auto_1fr] sm:grid-cols-[auto_1fr_auto] items-start gap-x-3 gap-y-3 sm:gap-x-5 p-3 sm:p-5 md:p-6 min-w-0">
        {/* Icon */}
        <div
          className="col-start-1 row-start-1 w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-xl sm:rounded-2xl flex items-center border border-white/5 shrink-0 overflow-hidden"
          style={{
            background: `linear-gradient(160deg, rgba(var(--color-primary-rgb), 0.26), rgba(var(--color-primary-rgb), 0.06))`,
            borderColor: "var(--surface-line)",
          }}
        >
          {renderShortcutIcon(shortcut)}
        </div>

        {/* Title and Subtitle */}
        <div className="col-span-2 row-start-2 sm:col-span-1 sm:col-start-2 sm:row-start-1 min-w-0">
          <div className="flex items-center gap-2 sm:gap-2.5 mb-1.5 sm:mb-2 min-w-0">
            {renderContainerStatus(container, hostOffline)}
            <h3
              className="font-semibold tracking-tight text-sm sm:text-lg md:text-xl leading-tight transition-colors truncate min-w-0 hover:text-(--color-primary)"
              style={{
                color: "var(--color-background-contrast)",
              }}
              title={shortcut.display_name}
            >
              {shortcut.display_name}
            </h3>
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="text-[11px] sm:text-sm font-mono px-2 sm:px-3 py-1 sm:py-1.5 rounded border border-white/5 truncate flex items-center gap-1.5 sm:gap-2 max-w-full min-w-0"
              style={{
                color: "rgba(var(--color-background-contrast-rgb), 0.75)",
                backgroundColor:
                  "color-mix(in srgb, var(--color-background) 55%, transparent)",
                borderColor: "var(--surface-line)",
              }}
              title={link || undefined}
            >
              {getLinkIcon(shortcut, "md")}
              <span className="truncate">{subtitle}</span>
            </span>
          </div>
        </div>

        {/* Star, menu, or the drag grip while reordering */}
        <div className="card-actions col-span-2 col-start-1 row-start-1 justify-self-end sm:col-span-1 sm:col-start-3 flex items-center gap-1 shrink-0">
          {isEditMode && (
            <span className="p-1.5 rounded-lg bg-slate-900/90 border border-white/10 pointer-events-none">
              <GripVertical className="w-4 h-4 text-slate-400" />
            </span>
          )}
          {onSelect && (
            <button
              aria-label={t("drawer.details")}
              title={t("drawer.details")}
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
              className="flex items-center justify-center min-w-10 min-h-10 p-1 rounded-lg cursor-pointer transition-colors text-slate-400 hover:text-white focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <Eye className="w-4 h-4" />
            </button>
          )}
          {showStar && (
            <button
              aria-label={
                shortcut.is_favorite
                  ? t("shortcuts.removeFromFavorites")
                  : t("shortcuts.addToFavorites")
              }
              aria-pressed={Boolean(shortcut.is_favorite)}
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite();
              }}
              className="flex items-center justify-center min-w-10 min-h-10 p-1 rounded-lg cursor-pointer transition-colors focus-visible:ring-2 focus-visible:ring-blue-400"
              style={{
                color: shortcut.is_favorite
                  ? "var(--color-primary)"
                  : "rgb(100, 116, 139)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = "var(--color-primary)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = shortcut.is_favorite
                  ? "var(--color-primary)"
                  : "rgb(100, 116, 139)";
              }}
            >
              <Star
                className={`w-4 h-4 ${shortcut.is_favorite ? "fill-current" : ""}`}
              />
            </button>
          )}

          {/* Three-dot menu - Hidden in edit mode */}
          {!isEditMode && (
            <div className={`relative ${showMenu ? "z-50" : ""}`}>
              <button
                aria-label={t("shortcuts.moreActions", {
                  name: shortcut.display_name,
                })}
                aria-expanded={showMenu}
                aria-haspopup="menu"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                className="flex items-center justify-center min-w-10 min-h-10 p-1 rounded-lg text-slate-400 hover:text-white focus-visible:ring-2 focus-visible:ring-blue-400 transition-colors"
                title={t("shortcuts.moreActions", { name: shortcut.display_name })}
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {/* Menu overlay */}
              {showMenu && (
                <>
                  {/* Backdrop to close menu */}
                  <div
                    className="fixed inset-0 z-40"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowMenu(false);
                    }}
                  />

                  {/* Menu content */}
                  <div
                    role="menu"
                    className="absolute right-0 top-full mt-1 z-50 rounded-lg border shadow-xl overflow-hidden min-w-[140px]"
                    style={{
                      backgroundColor: "var(--color-card-background)",
                      borderColor: "rgba(var(--color-primary-rgb), 0.3)",
                      boxShadow:
                        "0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.4)",
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Container controls */}
                    {container && (
                      <>
                        {isRunning ? (
                          <>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onStop?.();
                                setShowMenu(false);
                              }}
                              role="menuitem"
                              className="w-full px-3 py-2.5 sm:py-2 text-left text-sm flex items-center gap-2 hover:bg-red-500/10 text-red-400 transition-colors"
                            >
                              <Square
                                className="w-3.5 h-3.5"
                                fill="currentColor"
                              />
                              {t("containers.stop")}
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onRestart?.();
                                setShowMenu(false);
                              }}
                              role="menuitem"
                              className="w-full px-3 py-2.5 sm:py-2 text-left text-sm flex items-center gap-2 hover:bg-yellow-500/10 text-yellow-400 transition-colors"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                              {t("containers.restart")}
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onStart?.();
                              setShowMenu(false);
                            }}
                            role="menuitem"
                              className="w-full px-3 py-2.5 sm:py-2 text-left text-sm flex items-center gap-2 hover:bg-green-500/10 text-green-400 transition-colors"
                          >
                            <Play
                              className="w-3.5 h-3.5"
                              fill="currentColor"
                            />
                            {t("containers.start")}
                          </button>
                        )}
                        <div className="h-px bg-white/5" />
                      </>
                    )}

                    {/* Edit and Delete */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit();
                        setShowMenu(false);
                      }}
                      role="menuitem"
                              className="w-full px-3 py-2.5 sm:py-2 text-left text-sm flex items-center gap-2 text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      {t("common.edit")}
                    </button>
                    {onDelete && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete();
                          setShowMenu(false);
                        }}
                        role="menuitem"
                                className="w-full px-3 py-2.5 sm:py-2 text-left text-sm flex items-center gap-2 text-slate-400 hover:text-red-400 hover:bg-slate-800/50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {t("common.delete")}
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Description - Below image on mobile, in card on desktop */}
      {shortcut.description && (
        <p
          className="text-xs sm:text-sm leading-relaxed line-clamp-2 sm:line-clamp-3 px-3 sm:px-0 sm:mx-5 md:mx-6 mb-3 flex-1"
          style={{ color: "rgba(var(--color-background-contrast-rgb), 0.75)" }}
        >
          {shortcut.description}
        </p>
      )}
    </CardShell>
  );
});
