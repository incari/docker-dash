import { describe, expect, it } from "vitest";
import type { Host } from "../../types";
import {
  detectContainerTransitions,
  detectHostTransitions,
  snapshotContainers,
  snapshotHosts,
} from "../notifications";

function host(id: number, online: boolean, checked = true): Host {
  return {
    id,
    name: `host-${id}`,
    type: "local",
    url: null,
    hostname: null,
    color: null,
    position: id,
    enabled: true,
    status: {
      online,
      checked_at: checked ? "2026-12-20T00:00:00Z" : null,
      container_count: 0,
      error: null,
      error_code: null,
      failures: 0,
      retry_after: null,
    },
  } as Host;
}

describe("detectContainerTransitions", () => {
  it("reports running -> exited as stopped and the reverse as started", () => {
    const before = snapshotContainers([
      { id: "a", hostId: 1, state: "running", name: "alpha" },
      { id: "b", hostId: 1, state: "exited", name: "beta" },
    ]);
    const events = detectContainerTransitions(before, [
      { id: "a", hostId: 1, state: "exited", name: "alpha" },
      { id: "b", hostId: 1, state: "running", name: "beta" },
    ]);
    expect(events.map((e) => e.kind)).toEqual([
      "container-stopped",
      "container-started",
    ]);
    expect(events[0]?.containerName).toBe("alpha");
  });

  it("ignores unchanged states and containers with no previous snapshot", () => {
    const before = snapshotContainers([
      { id: "a", hostId: 1, state: "running", name: "alpha" },
    ]);
    const events = detectContainerTransitions(before, [
      { id: "a", hostId: 1, state: "running", name: "alpha" },
      { id: "c", hostId: 1, state: "exited", name: "gamma" },
    ]);
    expect(events).toEqual([]);
  });
});

describe("detectHostTransitions", () => {
  it("reports online -> offline and back, skipping unchecked hosts", () => {
    const before = snapshotHosts([host(1, true), host(2, false), host(3, true, false)]);
    expect(before.has(3)).toBe(false);
    const events = detectHostTransitions(before, [
      host(1, false),
      host(2, true),
      host(3, false),
    ]);
    expect(events.map((e) => [e.kind, e.hostName])).toEqual([
      ["host-offline", "host-1"],
      ["host-online", "host-2"],
    ]);
  });
});
