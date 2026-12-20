import { useCallback, useEffect, useRef, useState } from "react";
import { Play, RefreshCw, Square, X } from "../constants/icons";
import { useTranslation } from "react-i18next";
import type { DockerContainer } from "../types";
import { containersApi, type ContainerStats } from "../services/api";
import { Badge, type BadgeTone } from "./ui/Badge";
import { Button } from "./ui/Button";

interface ContainerDrawerProps {
  container: DockerContainer | null;
  onClose: () => void;
  onStart: (hostId: number, id: string) => void;
  onStop: (hostId: number, id: string) => void;
  onRestart: (hostId: number, id: string) => void;
}

function stateTone(state: string): BadgeTone {
  if (state === "running") return "success";
  if (state === "paused" || state === "restarting" || state === "created") return "warning";
  return "danger";
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes / 1024;
  let unit = units[0];
  for (let i = 1; i < units.length && value >= 1024; i++) {
    value /= 1024;
    unit = units[i];
  }
  return `${value.toFixed(1)} ${unit}`;
}

/**
 * Per-container detail drawer (docs/adr/0002): stats are sampled on
 * demand while it is open (5s), logs are fetched on open and refreshed
 * manually. Nothing streams for containers nobody is looking at.
 */
export function ContainerDrawer({
  container,
  onClose,
  onStart,
  onStop,
  onRestart,
}: ContainerDrawerProps) {
  const { t } = useTranslation();
  const [stats, setStats] = useState<ContainerStats | null>(null);
  const [statsError, setStatsError] = useState(false);
  const [logs, setLogs] = useState("");
  const [logsError, setLogsError] = useState(false);
  const [closing, setClosing] = useState(false);
  const closeStarted = useRef(false);
  const touchStartX = useRef<number | null>(null);

  // Collapsing plays the exit animation before unmounting.
  const requestClose = useCallback(() => {
    if (closeStarted.current) return;
    closeStarted.current = true;
    setClosing(true);
    window.setTimeout(onClose, 180);
  }, [onClose]);

  const hostId = container?.hostId;
  const containerId = container?.id;

  const loadStats = useCallback(async () => {
    if (hostId === undefined || !containerId) return;
    try {
      const sample = await containersApi.stats(hostId, containerId);
      setStats(sample);
      setStatsError(false);
    } catch {
      setStatsError(true);
    }
  }, [hostId, containerId]);

  const loadLogs = useCallback(async () => {
    if (hostId === undefined || !containerId) return;
    try {
      const text = await containersApi.logs(hostId, containerId, 200);
      setLogs(text);
      setLogsError(false);
    } catch {
      setLogsError(true);
    }
  }, [hostId, containerId]);

  useEffect(() => {
    if (!container) return;
    setStats(null);
    setLogs("");
    setStatsError(false);
    setLogsError(false);
    setClosing(false);
    closeStarted.current = false;
    void loadStats();
    void loadLogs();
    const interval = setInterval(() => void loadStats(), 5000);
    return () => clearInterval(interval);
  }, [container, loadStats, loadLogs]);

  useEffect(() => {
    if (!container) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") requestClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [container, requestClose]);

  if (!container) return null;

  const isRunning = container.state === "running";

  return (
    <div className="fixed inset-0 z-[70]" role="presentation">
      <button
        aria-label={t("common.close", { defaultValue: "Cerrar" })}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer"
        onClick={requestClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={container.name}
        className="thin-scroll absolute inset-0 overflow-y-auto p-5 sm:left-auto sm:right-0 sm:top-0 sm:h-full sm:w-[min(92vw,480px)] sm:border-l"
        style={{
          backgroundColor: "var(--color-card-background)",
          borderColor: "var(--surface-line)",
          color: "var(--color-background-contrast)",
          animation: closing
            ? "drawer-out 0.18s ease-in forwards"
            : "drawer-in 0.18s ease-out",
        }}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const startX = touchStartX.current;
          touchStartX.current = null;
          if (startX === null) return;
          const dx = (e.changedTouches[0]?.clientX ?? startX) - startX;
          if (dx > 90) requestClose();
        }}
      >
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="break-all font-mono text-lg font-semibold leading-tight">
              {container.name}
            </h2>
            <p className="mt-1 text-xs break-all" style={{ color: "var(--text-dim)" }}>
              {container.hostName} · {container.image}
            </p>
          </div>
          <Badge tone={stateTone(container.state)}>{container.state}</Badge>
          <Button variant="ghost" size="icon" className="min-w-10 min-h-10 shrink-0" onClick={requestClose} aria-label={t("common.close", { defaultValue: "Cerrar" })}>
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {isRunning ? (
            <>
              <Button variant="danger" size="sm" className="min-h-10" onClick={() => onStop(container.hostId, container.id)}>
                <Square className="w-3.5 h-3.5" /> {t("containers.stop")}
              </Button>
              <Button variant="outline" size="sm" className="min-h-10" onClick={() => onRestart(container.hostId, container.id)}>
                <RefreshCw className="w-3.5 h-3.5" /> {t("containers.restart")}
              </Button>
            </>
          ) : (
            <Button size="sm" className="min-h-10" onClick={() => onStart(container.hostId, container.id)}>
              <Play className="w-3.5 h-3.5" /> {t("containers.start")}
            </Button>
          )}
        </div>

        <section aria-label={t("drawer.stats")} className="mt-7">
          <h3 className="text-sm font-semibold">{t("drawer.stats")}</h3>
          {statsError ? (
            <p className="mt-2 text-sm" style={{ color: "var(--text-dim)" }}>
              {t("drawer.noStats")}
            </p>
          ) : stats ? (
            <div className="mt-3 space-y-4">
              <div>
                <div className="flex items-baseline justify-between text-sm">
                  <span style={{ color: "var(--text-dim)" }}>{t("drawer.cpu")}</span>
                  <span className="font-mono font-semibold">{stats.cpuPercent.toFixed(1)}%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full transition-[width] duration-500"
                    style={{
                      width: `${Math.min(100, stats.cpuPercent)}%`,
                      backgroundColor: "var(--color-primary)",
                    }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-baseline justify-between text-sm">
                  <span style={{ color: "var(--text-dim)" }}>{t("drawer.memory")}</span>
                  <span className="font-mono text-xs">
                    {formatBytes(stats.memoryUsageBytes)} / {formatBytes(stats.memoryLimitBytes)} ·{" "}
                    {stats.memoryPercent.toFixed(1)}%
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full transition-[width] duration-500"
                    style={{
                      width: `${Math.min(100, stats.memoryPercent)}%`,
                      backgroundColor: "#34d399",
                    }}
                  />
                </div>
              </div>
              <p className="text-[11px]" style={{ color: "var(--text-dim)" }}>
                {t("drawer.updated")} {new Date(stats.updatedAt).toLocaleTimeString()}
              </p>
            </div>
          ) : (
            <p className="mt-2 text-sm" style={{ color: "var(--text-dim)" }}>
              {t("drawer.noStats")}
            </p>
          )}
        </section>

        <section aria-label={t("drawer.logs")} className="mt-7">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">{t("drawer.logs")}</h3>
            <Button variant="ghost" size="sm" className="min-h-10" onClick={() => void loadLogs()}>
              <RefreshCw className="w-3.5 h-3.5" /> {t("drawer.refresh")}
            </Button>
          </div>
          {logsError ? (
            <p className="mt-2 text-sm text-red-400">{t("drawer.noLogs")}</p>
          ) : (
            <pre
              className="thin-scroll mt-3 max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-xl border p-3 font-mono text-xs leading-relaxed"
              style={{
                backgroundColor:
                  "color-mix(in srgb, var(--color-background) 60%, transparent)",
                borderColor: "var(--surface-line)",
                color: "var(--color-background-contrast)",
              }}
            >
              {logs || t("drawer.noLogs")}
            </pre>
          )}
        </section>
      </aside>
    </div>
  );
}
