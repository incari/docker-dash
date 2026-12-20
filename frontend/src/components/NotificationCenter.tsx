import { useEffect } from "react";
import { Bell, Play, Server, Square, Trash2, X } from "../constants/icons";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import type { AppNotification } from "../utils/notifications";
import { Button } from "./ui/Button";

interface NotificationCenterProps {
  open: boolean;
  items: AppNotification[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onItemClick: (item: AppNotification) => void;
}

function describe(item: AppNotification, t: TFunction) {
  switch (item.kind) {
    case "container-started":
      return { Icon: Play, color: "#34d399", text: t("notifications.containerStarted", { name: item.containerName ?? "" }) };
    case "container-stopped":
      return { Icon: Square, color: "#f87171", text: t("notifications.containerStopped", { name: item.containerName ?? "" }) };
    case "host-online":
      return { Icon: Server, color: "#34d399", text: t("notifications.hostOnline", { name: item.hostName ?? "" }) };
    case "host-offline":
      return { Icon: Server, color: "#f87171", text: t("notifications.hostOffline", { name: item.hostName ?? "" }) };
  }
}

/**
 * Notification inbox (MailCheap-style bell): opening it marks everything
 * read, each item links to the container or host it is about.
 */
export function NotificationCenter({
  open,
  items,
  onClose,
  onMarkAllRead,
  onClearAll,
  onItemClick,
}: NotificationCenterProps) {
  const { t } = useTranslation();

  useEffect(() => {
    if (open) onMarkAllRead();
  }, [open, onMarkAllRead]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[75]" role="presentation">
      <button
        aria-label={t("common.close", { defaultValue: "Cerrar" })}
        className="absolute inset-0 bg-black/50 cursor-pointer"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t("notifications.title")}
        className="absolute right-3 top-3 bottom-3 flex w-[min(92vw,380px)] flex-col overflow-hidden rounded-[20px] border shadow-2xl"
        style={{
          backgroundColor: "var(--color-card-background)",
          borderColor: "var(--surface-line-strong)",
          color: "var(--color-background-contrast)",
          boxShadow: "var(--shadow-card-hover)",
        }}
      >
        <div className="flex items-center gap-2 border-b px-4 py-3" style={{ borderColor: "var(--surface-line)" }}>
          <Bell className="w-4 h-4" style={{ color: "var(--text-dim)" }} />
          <h2 className="flex-1 text-sm font-semibold">{t("notifications.title")}</h2>
          {items.length > 0 && (
            <Button variant="ghost" size="sm" onClick={onClearAll}>
              <Trash2 className="w-3.5 h-3.5" /> {t("notifications.clear")}
            </Button>
          )}
          <Button variant="ghost" size="icon" onClick={onClose} aria-label={t("common.close", { defaultValue: "Cerrar" })}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {items.length === 0 ? (
            <p className="px-3 py-10 text-center text-sm" style={{ color: "var(--text-dim)" }}>
              {t("notifications.empty")}
            </p>
          ) : (
            items.map((item) => {
              const { Icon, color, text } = describe(item, t);
              return (
                <button
                  key={item.id}
                  onClick={() => onItemClick(item)}
                  className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-white/[0.04] cursor-pointer"
                >
                  <span
                    className="mt-0.5 p-1.5 rounded-lg shrink-0"
                    style={{ backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)`, color }}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm">{text}</span>
                    <span className="block text-[11px]" style={{ color: "var(--text-dim)" }}>
                      {new Date(item.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </span>
                  {!item.read && (
                    <span
                      className="mt-2 h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: "var(--color-primary)" }}
                    />
                  )}
                </button>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
