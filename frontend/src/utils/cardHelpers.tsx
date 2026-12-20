import React, { useState, useCallback } from "react";
import { LinkIcon, Dock } from "../constants/icons";
import { DynamicIcon } from "../components/DynamicIcon";
import type { Shortcut, DockerContainer } from "../types";
import i18n from "../i18n";

// Alias for backward compatibility
type Container = DockerContainer;

/**
 * Shared utility functions for shortcut cards
 */

/**
 * Get the appropriate icon for the link type
 */
export const getLinkIcon = (
  shortcut: Shortcut,
  size: "sm" | "md" | "lg" = "md",
) => {
  const sizeClasses = {
    sm: "w-3 h-3",
    md: "w-3 h-3 sm:w-3.5 sm:h-3.5",
    lg: "w-3.5 h-3.5",
  };

  if (shortcut.url) {
    return <LinkIcon className={`${sizeClasses[size]} shrink-0`} />;
  } else if (shortcut.port) {
    return <Dock className={`${sizeClasses[size]} shrink-0`} />;
  }
  return null;
};

/**
 * Component to render an image with fallback to DynamicIcon on error
 */
const ShortcutImage: React.FC<{
  src: string;
  alt: string;
  fallbackIcon: string;
}> = ({ src, alt, fallbackIcon }) => {
  const [hasError, setHasError] = useState(false);

  const handleError = useCallback(() => {
    setHasError(true);
  }, []);

  if (hasError) {
    return (
      <DynamicIcon
        name={fallbackIcon}
        className="w-full h-full"
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className="w-full h-full object-contain"
      onError={handleError}
    />
  );
};

/**
 * Render the shortcut icon (image or dynamic icon)
 * Falls back to DynamicIcon if the image URL fails to load
 */
export const renderShortcutIcon = (shortcut: Shortcut) => {
  const fallbackIcon = shortcut.icon || "Server";

  if (
    shortcut.icon &&
    (shortcut.icon.startsWith("http") || shortcut.icon.includes("/"))
  ) {
    const src = shortcut.icon.startsWith("http")
      ? shortcut.icon
      : `/${shortcut.icon}`;
    return (
      <ShortcutImage
        src={src}
        alt={shortcut.display_name}
        fallbackIcon={fallbackIcon}
      />
    );
  }
  return (
    <DynamicIcon
      name={fallbackIcon}
      className="w-full h-full"
    />
  );
};

/**
 * Render the container status indicator.
 *
 * Colour alone used to carry the state, and paused, restarting and exited all
 * shared one red dot. Each state now has its own shape as well as colour, and
 * a label for screen readers and the hover tooltip. A server that did not
 * answer gets its own grey mark instead of the tile looking like a plain link.
 */
export const renderContainerStatus = (
  container: Container | undefined | null,
  hostOffline?: boolean,
) => {
  let kind: "running" | "transition" | "stopped" | "offline";
  if (container) {
    const state = container.state;
    kind =
      state === "running"
        ? "running"
        : state === "paused" || state === "restarting" || state === "created"
          ? "transition"
          : "stopped";
  } else if (hostOffline) {
    kind = "offline";
  } else {
    return null;
  }

  const label =
    kind === "offline"
      ? i18n.t("containers.status.hostOffline")
      : i18n.t(`containers.status.${container!.state}`, {
          defaultValue: container!.state,
        });

  const shape = {
    running: "rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]",
    transition: "rounded-full border-2 border-amber-400",
    stopped: "rounded-[2px] bg-red-500",
    offline: "rounded-full border-2 border-dashed border-slate-400",
  }[kind];

  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={`inline-block w-2 h-2 shrink-0 ${shape}`}
    />
  );
};

/**
 * Get the link and subtitle for a shortcut
 */
export const getShortcutLink = (
  shortcut: Shortcut,
  container: Container | null | undefined,
  tailscaleIP: string | null,
  maxLength: number = 40,
): { link: string | null; subtitle: string } => {
  let link: string | null = null;
  let subtitle = i18n.t("shortcuts.noLink");

  if (shortcut.url) {
    link = shortcut.url;
    // Show the host, not the raw URL: the full string under every title is
    // noise and long URLs break the card layout.
    let displayUrl = shortcut.url;
    try {
      displayUrl = new URL(shortcut.url).host;
    } catch {
      // Not a parseable absolute URL: show it as stored.
    }
    subtitle =
      displayUrl.length > maxLength
        ? displayUrl.substring(0, maxLength) + "..."
        : displayUrl;
  } else if (shortcut.port) {
    // The detected Tailscale IP is the dashboard's own machine, so it only
    // stands in for the local server. A shortcut on another server keeps that
    // server's host even if the flag was set; opening the port here would hit
    // the wrong machine.
    if (
      (shortcut as any).use_tailscale &&
      tailscaleIP &&
      !shortcut.host_hostname
    ) {
      link = `http://${tailscaleIP}:${shortcut.port}`;
      subtitle = `Tailscale :${shortcut.port}`;
    } else {
      // A port on a remote server has to be opened against that server, not
      // against whichever machine happens to be serving the dashboard. The
      // local host sends no hostname, and then the browser's own is right
      // however the dashboard was reached - LAN, Tailscale or a tunnel.
      const host = shortcut.host_hostname || window.location.hostname;
      link = `http://${host}:${shortcut.port}`;
      // On a remote server the port alone does not say which machine will
      // answer, and the favourites are deliberately not grouped by server.
      subtitle = shortcut.host_hostname
        ? `${shortcut.host_name || host} :${shortcut.port}`
        : `:${shortcut.port}`;
    }
  } else if (container) {
    // Nothing to open. Say why: a host-network container has no published
    // port to open (its UI, unknown to the known-port map, listens on the
    // host), an internal service only exposes ports inside its own network,
    // and otherwise the server is all there is to say - on a fleet it is the
    // only thing telling two identically named containers apart.
    const reason = container.hostNetwork
      ? i18n.t("shortcuts.hostNetwork")
      : container.exposedPorts && container.exposedPorts.length > 0
        ? i18n.t("shortcuts.exposedOnly", { port: container.exposedPorts[0] })
        : i18n.t("shortcuts.containerOnly");
    subtitle =
      shortcut.host_name && shortcut.host_hostname
        ? `${shortcut.host_name} · ${reason}`
        : reason;
  }

  return { link, subtitle };
};
