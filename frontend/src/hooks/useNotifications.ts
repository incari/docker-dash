import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { DockerContainer, Host } from "../types";
import {
  detectContainerTransitions,
  detectHostTransitions,
  snapshotContainers,
  snapshotHosts,
  type AppNotification,
  type NotificationEvent,
} from "../utils/notifications";

const STORAGE_KEY = "dd-notifications";
const MAX_ITEMS = 50;

function loadInitial(): AppNotification[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AppNotification[]) : [];
  } catch {
    return [];
  }
}

/**
 * Derives notifications from the dashboard's existing polls and persists
 * them locally. The first snapshot only seeds the baseline, so a fresh
 * load never announces transitions that happened while nobody watched.
 */
export function useNotifications(containers: DockerContainer[], hosts: Host[]) {
  const [items, setItems] = useState<AppNotification[]>(loadInitial);
  const prevContainers = useRef<Map<string, string> | null>(null);
  const prevHosts = useRef<Map<number, boolean> | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage full or unavailable: notifications just stop persisting.
    }
  }, [items]);

  useEffect(() => {
    const events: NotificationEvent[] = [];

    if (prevContainers.current === null) {
      if (containers.length > 0) {
        prevContainers.current = snapshotContainers(containers);
      }
    } else {
      events.push(...detectContainerTransitions(prevContainers.current, containers));
      prevContainers.current = snapshotContainers(containers);
    }

    const hostSnapshot = snapshotHosts(hosts);
    if (prevHosts.current === null) {
      if (hostSnapshot.size > 0) prevHosts.current = hostSnapshot;
    } else {
      events.push(...detectHostTransitions(prevHosts.current, hosts));
      prevHosts.current = hostSnapshot;
    }

    if (events.length === 0) return;
    const now = Date.now();
    const fresh: AppNotification[] = events.map((event, i) => ({
      ...event,
      id: `${event.kind}:${event.hostId}:${event.containerId ?? "host"}:${now}:${i}`,
      createdAt: now,
      read: false,
    }));
    setItems((current) => [...fresh, ...current].slice(0, MAX_ITEMS));
  }, [containers, hosts]);

  const unreadCount = useMemo(
    () => items.filter((item) => !item.read).length,
    [items],
  );

  const markAllRead = useCallback(() => {
    setItems((current) =>
      current.every((item) => item.read)
        ? current
        : current.map((item) => ({ ...item, read: true })),
    );
  }, []);

  const clearAll = useCallback(() => setItems([]), []);

  return { items, unreadCount, markAllRead, clearAll };
}
