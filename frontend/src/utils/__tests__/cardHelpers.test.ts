import { describe, expect, it } from "vitest";
import { getShortcutLink } from "../cardHelpers";
import type { Shortcut } from "../../types";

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
