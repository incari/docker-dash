import { Play, Server, Square, Star } from "../constants/icons";
import { useTranslation } from "react-i18next";
import type { DockerContainer, Host } from "../types";

interface OverviewStatsProps {
  hosts: Host[];
  containers: DockerContainer[];
  favoritesCount: number;
}

/**
 * System snapshot at the top of the Panel (MailCheap-style overview):
 * answers "how is everything?" in one glance — hosts answering, what is
 * running, what is stopped, and how big the favourites board is.
 */
export function OverviewStats({ hosts, containers, favoritesCount }: OverviewStatsProps) {
  const { t } = useTranslation();

  const enabledHosts = hosts.filter((h) => h.enabled);
  const hostsOnline = enabledHosts.filter((h) => h.status.online).length;
  const running = containers.filter((c) => c.state === "running").length;
  const stopped = containers.filter((c) => c.state === "exited").length;

  const tiles = [
    {
      Icon: Server,
      label: t("overview.hosts"),
      value: `${hostsOnline}/${enabledHosts.length}`,
      color: "#34d399",
    },
    {
      Icon: Play,
      label: t("overview.running"),
      value: String(running),
      color: "var(--color-primary)",
    },
    {
      Icon: Square,
      label: t("overview.stopped"),
      value: String(stopped),
      color: "var(--text-dim)",
    },
    {
      Icon: Star,
      label: t("overview.favorites"),
      value: String(favoritesCount),
      color: "#fbbf24",
    },
  ];

  // Below lg there is no sidebar snapshot, so the Panel carries the
  // overview; from lg up the sidebar block says the same numbers and
  // repeating them here is duplication.
  return (
    <section aria-label={t("overview.title")} className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 lg:hidden">
      {tiles.map(({ Icon, label, value, color }) => (
        <div
          key={label}
          className="flex items-center gap-3 rounded-[20px] border p-4"
          style={{
            backgroundColor: "var(--color-card-background)",
            borderColor: "var(--surface-line)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <span
            className="p-2.5 rounded-xl shrink-0"
            style={{ backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)`, color }}
          >
            <Icon className="w-5 h-5" />
          </span>
          <span className="min-w-0">
            <span className="block text-xs" style={{ color: "var(--text-dim)" }}>
              {label}
            </span>
            <span
              className="block font-mono text-xl sm:text-2xl font-semibold leading-tight"
              style={{ color: "var(--color-background-contrast)" }}
            >
              {value}
            </span>
          </span>
        </div>
      ))}
    </section>
  );
}
