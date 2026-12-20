import type { DockerContainer, Host } from "../types";

/**
 * Notifications are derived from the polls the dashboard already makes
 * (see docs/adr/0002-realtime-on-demand): a container that was running and
 * is not any more, one that just started, a host that stopped answering
 * or came back. Pure transition logic lives here so it can be tested
 * without React.
 */

export type NotificationKind =
  | "container-started"
  | "container-stopped"
  | "host-online"
  | "host-offline";

export interface NotificationEvent {
  kind: NotificationKind;
  hostId: number;
  hostName?: string;
  containerId?: string;
  containerName?: string;
}

export interface AppNotification extends NotificationEvent {
  id: string;
  createdAt: number;
  read: boolean;
}

type ContainerSnapshot = Pick<DockerContainer, "id" | "hostId" | "state" | "name">;

export function snapshotContainers(
  containers: ContainerSnapshot[],
): Map<string, string> {
  return new Map(containers.map((c) => [`${c.hostId}:${c.id}`, c.state]));
}

export function detectContainerTransitions(
  previous: ReadonlyMap<string, string>,
  containers: ContainerSnapshot[],
): NotificationEvent[] {
  const events: NotificationEvent[] = [];
  for (const container of containers) {
    const before = previous.get(`${container.hostId}:${container.id}`);
    if (before === undefined) continue;
    const wasRunning = before === "running";
    const isRunning = container.state === "running";
    if (wasRunning && !isRunning) {
      events.push({
        kind: "container-stopped",
        hostId: container.hostId,
        containerId: container.id,
        containerName: container.name,
      });
    } else if (!wasRunning && isRunning) {
      events.push({
        kind: "container-started",
        hostId: container.hostId,
        containerId: container.id,
        containerName: container.name,
      });
    }
  }
  return events;
}

/** Only hosts that have actually been checked carry an online state. */
export function snapshotHosts(
  hosts: Pick<Host, "id" | "enabled" | "status">[],
): Map<number, boolean> {
  const map = new Map<number, boolean>();
  for (const host of hosts) {
    if (host.enabled && host.status.checked_at !== null) {
      map.set(host.id, host.status.online);
    }
  }
  return map;
}

export function detectHostTransitions(
  previous: ReadonlyMap<number, boolean>,
  hosts: Pick<Host, "id" | "name" | "enabled" | "status">[],
): NotificationEvent[] {
  const events: NotificationEvent[] = [];
  for (const host of hosts) {
    const wasOnline = previous.get(host.id);
    if (wasOnline === undefined) continue;
    const isOnline = host.status.online;
    if (wasOnline && !isOnline) {
      events.push({ kind: "host-offline", hostId: host.id, hostName: host.name });
    } else if (!wasOnline && isOnline) {
      events.push({ kind: "host-online", hostId: host.id, hostName: host.name });
    }
  }
  return events;
}
