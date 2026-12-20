import { describe, expect, it } from "vitest";
import { getShortcutLink } from "../cardHelpers";
import type { DockerContainer, Shortcut } from "../../types";

const TAILSCALE_IP = "100.64.0.1";

const shortcut = (overrides: Partial<Shortcut> & Record<string, unknown>) =>
  ({
    id: 1,
    display_name: "Plex",
    port: 8096,
    url: null,
    host_hostname: null,
    use_tailscale: 0,
    ...overrides,
  }) as unknown as Shortcut;

describe("getShortcutLink with Tailscale", () => {
  it("opens a local shortcut on the Tailscale IP when asked to", () => {
    const { link, subtitle } = getShortcutLink(
      shortcut({ use_tailscale: 1 }),
      undefined,
      TAILSCALE_IP,
    );
    expect(link).toBe(`http://${TAILSCALE_IP}:8096`);
    expect(subtitle).toBe("Tailscale :8096");
  });

  it("keeps the browser's host when the shortcut does not ask for Tailscale", () => {
    const { link } = getShortcutLink(shortcut({}), undefined, TAILSCALE_IP);
    expect(link).toBe(`http://${window.location.hostname}:8096`);
  });

  it("keeps the browser's host when no Tailscale IP was detected", () => {
    const { link } = getShortcutLink(
      shortcut({ use_tailscale: 1 }),
      undefined,
      null,
    );
    expect(link).toBe(`http://${window.location.hostname}:8096`);
  });

  it("never sends a remote server's port to this machine's Tailscale IP", () => {
    const { link, subtitle } = getShortcutLink(
      shortcut({
        use_tailscale: 1,
        host_hostname: "nas.tailnet.ts.net",
        host_name: "NAS",
      }),
      undefined,
      TAILSCALE_IP,
    );
    expect(link).toBe("http://nas.tailnet.ts.net:8096");
    expect(subtitle).toBe("NAS :8096");
  });
});

describe("getShortcutLink subtitles for portless containers", () => {
  const container = (overrides: Record<string, unknown>) =>
    ({
      id: "abc",
      name: "svc",
      state: "running",
      status: "Up",
      image: "img",
      ports: [],
      composeProject: null,
      composeService: null,
      hostId: 1,
      hostName: "local",
      ...overrides,
    }) as unknown as DockerContainer;

  const bareShortcut = shortcut({ port: null, url: null });

  it("shows only the host for URL shortcuts, not the raw URL", () => {
    const { subtitle } = getShortcutLink(
      shortcut({ port: null, url: "https://example.org/apps/player?x=1" }),
      undefined,
      null,
    );
    expect(subtitle).toBe("example.org");
  });

  it("names the host network when Docker publishes no port", () => {
    const { link, subtitle } = getShortcutLink(
      bareShortcut,
      container({ hostNetwork: true }),
      null,
    );
    expect(link).toBeNull();
    expect(subtitle).toBe("Host network");
  });

  it("names the exposed port for internal-only services", () => {
    const { link, subtitle } = getShortcutLink(
      bareShortcut,
      container({ hostNetwork: false, exposedPorts: [8080] }),
      null,
    );
    expect(link).toBeNull();
    expect(subtitle).toBe("Exposed :8080 (not published)");
  });
});
