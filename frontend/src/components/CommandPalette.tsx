import { useEffect, useMemo, useRef, useState } from "react";
import {
  Edit3,
  Layers,
  LayoutDashboard,
  Plus,
  Search,
  Server,
  Settings,
} from "../constants/icons";
import { useTranslation } from "react-i18next";
import type { DockerContainer, Host, Shortcut } from "../types";
import { findContainerForShortcut } from "../utils/dashboardHelpers";
import { getShortcutLink, renderShortcutIcon } from "../utils/cardHelpers";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  shortcuts: Shortcut[];
  containers: DockerContainer[];
  hosts: Host[];
  tailscaleIP: string | null;
  isEditMode: boolean;
  onGoDashboard: () => void;
  onGoShortcuts: () => void;
  onGoSettings: () => void;
  onAddShortcut: () => void;
  onToggleEditMode: (mode: boolean) => void;
  onSelectContainer: (container: DockerContainer) => void;
}

interface PaletteItem {
  id: string;
  group: string;
  label: string;
  hint: string;
  icon: React.ReactNode;
  run: () => void;
}

/**
 * ⌘K command palette (MailCheap-style discovery): every shortcut,
 * container, host and app action in one keyboard-first place.
 * Opened from App via a capture-phase ⌘K/Ctrl+K listener.
 */
export function CommandPalette({
  open,
  onClose,
  shortcuts,
  containers,
  hosts,
  tailscaleIP,
  isEditMode,
  onGoDashboard,
  onGoShortcuts,
  onGoSettings,
  onAddShortcut,
  onToggleEditMode,
  onSelectContainer,
}: CommandPaletteProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelected(0);
      inputRef.current?.focus();
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const shortcutItems: PaletteItem[] = shortcuts.map((shortcut) => ({
      id: `shortcut-${shortcut.id}`,
      group: t("palette.shortcuts"),
      label: shortcut.display_name,
      hint: shortcut.port ? `:${shortcut.port}` : (shortcut.url ?? ""),
      icon: renderShortcutIcon(shortcut),
      run: () => {
        const { link } = getShortcutLink(
          shortcut,
          findContainerForShortcut(shortcut, containers),
          tailscaleIP,
          40,
        );
        if (link) window.open(link, "_blank", "noopener");
        else onGoDashboard();
      },
    }));

    const containerItems: PaletteItem[] = containers.map((container) => ({
      id: `container-${container.hostId}-${container.id}`,
      group: t("palette.containers"),
      label: container.name,
      hint: `${container.hostName} · ${container.state}`,
      icon: <Server className="w-4 h-4" />,
      run: () => onSelectContainer(container),
    }));

    const hostItems: PaletteItem[] = hosts.map((host) => ({
      id: `host-${host.id}`,
      group: t("palette.hosts"),
      label: host.name,
      hint: host.status.online ? "online" : "offline",
      icon: <Server className="w-4 h-4" />,
      run: onGoShortcuts,
    }));

    const actionItems: PaletteItem[] = [
      {
        id: "action-add",
        group: t("palette.actions"),
        label: t("palette.addShortcut"),
        hint: "",
        icon: <Plus className="w-4 h-4" />,
        run: onAddShortcut,
      },
      {
        id: "action-reorder",
        group: t("palette.actions"),
        label: isEditMode ? t("palette.doneReordering") : t("palette.reorder"),
        hint: "",
        icon: <Edit3 className="w-4 h-4" />,
        run: () => onToggleEditMode(!isEditMode),
      },
      {
        id: "action-dashboard",
        group: t("palette.actions"),
        label: t("palette.goDashboard"),
        hint: "",
        icon: <LayoutDashboard className="w-4 h-4" />,
        run: onGoDashboard,
      },
      {
        id: "action-shortcuts",
        group: t("palette.actions"),
        label: t("palette.goShortcuts"),
        hint: "",
        icon: <Layers className="w-4 h-4" />,
        run: onGoShortcuts,
      },
      {
        id: "action-settings",
        group: t("palette.actions"),
        label: t("palette.goSettings"),
        hint: "",
        icon: <Settings className="w-4 h-4" />,
        run: onGoSettings,
      },
    ];

    return [...shortcutItems, ...containerItems, ...hostItems, ...actionItems];
  }, [
    shortcuts,
    containers,
    hosts,
    tailscaleIP,
    isEditMode,
    t,
    onGoDashboard,
    onGoShortcuts,
    onGoSettings,
    onAddShortcut,
    onToggleEditMode,
    onSelectContainer,
  ]);

  const filtered = useMemo(() => {
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return items;
    return items.filter((item) => {
      const haystack = `${item.label} ${item.hint} ${item.group}`.toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });
  }, [items, query]);

  useEffect(() => setSelected(0), [query]);

  if (!open) return null;

  const groups: Array<{ name: string; items: PaletteItem[] }> = [];
  for (const item of filtered) {
    const group = groups.find((g) => g.name === item.group);
    if (group) group.items.push(item);
    else groups.push({ name: item.group, items: [item] });
  }

  const flatIndex = (target: PaletteItem) => filtered.indexOf(target);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelected((s) => Math.min(s + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelected((s) => Math.max(s - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = filtered[selected];
      if (item) {
        item.run();
        onClose();
      }
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[80]" role="presentation">
      <button
        aria-label={t("common.close", { defaultValue: "Cerrar" })}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("palette.placeholder")}
        className="absolute left-1/2 top-[10%] w-[min(92vw,560px)] -translate-x-1/2 overflow-hidden rounded-[20px] border shadow-2xl"
        style={{
          backgroundColor: "var(--color-card-background)",
          borderColor: "var(--surface-line-strong)",
          boxShadow: "var(--shadow-card-hover)",
          color: "var(--color-background-contrast)",
        }}
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center gap-2 border-b px-4" style={{ borderColor: "var(--surface-line)" }}>
          <Search className="w-4 h-4 shrink-0" style={{ color: "var(--text-dim)" }} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("palette.placeholder")}
            className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-slate-500"
            aria-label={t("palette.placeholder")}
          />
        </div>
        <div className="max-h-[50vh] overflow-y-auto p-2">
          {filtered.length === 0 && (
            <p className="px-3 py-6 text-center text-sm" style={{ color: "var(--text-dim)" }}>
              {t("palette.noResults")}
            </p>
          )}
          {groups.map((group) => (
            <div key={group.name} className="mb-1 last:mb-0">
              <p className="px-3 pb-1 pt-2 text-[11px] font-medium" style={{ color: "var(--text-dim)" }}>
                {group.name}
              </p>
              {group.items.map((item) => {
                const index = flatIndex(item);
                const active = index === selected;
                return (
                  <button
                    key={item.id}
                    onMouseEnter={() => setSelected(index)}
                    onClick={() => {
                      item.run();
                      onClose();
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active
                        ? "color-mix(in srgb, var(--color-primary) 12%, transparent)"
                        : "transparent",
                      color: "var(--color-background-contrast)",
                    }}
                  >
                    <span className="flex w-6 shrink-0 items-center justify-center" style={{ color: "var(--text-dim)" }}>
                      {item.icon}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.hint && (
                      <span className="truncate font-mono text-xs" style={{ color: "var(--text-dim)" }}>
                        {item.hint}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
