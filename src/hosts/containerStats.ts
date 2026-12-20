/**
 * Pure normalisation of a dockerode one-shot stats sample.
 *
 * Kept free of dockerode and the registry so the maths can be tested
 * without a daemon: `docker container stats` reports cumulative counters,
 * so CPU percent is a ratio between successive samples.
 */

export interface CpuSample {
  totalUsage: number;
  systemUsage: number;
  onlineCpus: number;
}

export interface ContainerStatsSample {
  cpuPercent: number;
  memoryUsageBytes: number;
  memoryLimitBytes: number;
  memoryPercent: number;
  updatedAt: string;
}

export function calculateCpuPercent(
  current: CpuSample,
  previous: CpuSample,
): number {
  // A zero previous sample is the container's first reading: there is no
  // meaningful interval to rate against yet.
  if (previous.totalUsage === 0 || previous.systemUsage === 0) return 0;
  const cpuDelta = current.totalUsage - previous.totalUsage;
  const systemDelta = current.systemUsage - previous.systemUsage;
  if (cpuDelta < 0 || systemDelta <= 0) return 0;
  return (cpuDelta / systemDelta) * current.onlineCpus * 100;
}

/** Shape of the subset of dockerode's stats payload we read. */
interface RawStats {
  cpu_stats?: {
    cpu_usage?: { total_usage?: number };
    system_cpu_usage?: number;
    online_cpus?: number;
  };
  precpu_stats?: {
    cpu_usage?: { total_usage?: number };
    system_cpu_usage?: number;
    online_cpus?: number;
  };
  memory_stats?: {
    usage?: number;
    limit?: number;
  };
}

function toCpuSample(part: RawStats["cpu_stats"]): CpuSample {
  return {
    totalUsage: part?.cpu_usage?.total_usage ?? 0,
    systemUsage: part?.system_cpu_usage ?? 0,
    onlineCpus: part?.online_cpus ?? 1,
  };
}

export function normalizeContainerStats(
  raw: RawStats,
  now: Date = new Date(),
): ContainerStatsSample {
  const current = toCpuSample(raw.cpu_stats);
  const previous = toCpuSample(raw.precpu_stats);
  const memoryUsageBytes = raw.memory_stats?.usage ?? 0;
  const memoryLimitBytes = raw.memory_stats?.limit ?? 0;

  return {
    cpuPercent: Math.round(calculateCpuPercent(current, previous) * 10) / 10,
    memoryUsageBytes,
    memoryLimitBytes,
    memoryPercent:
      memoryLimitBytes > 0
        ? Math.round((memoryUsageBytes / memoryLimitBytes) * 1000) / 10
        : 0,
    updatedAt: now.toISOString(),
  };
}
