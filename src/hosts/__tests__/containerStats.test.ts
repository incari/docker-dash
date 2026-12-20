import { describe, expect, it } from "vitest";
import {
  calculateCpuPercent,
  normalizeContainerStats,
} from "../containerStats.js";

describe("calculateCpuPercent", () => {
  it("scales the cpu/system ratio by online cpus", () => {
    const percent = calculateCpuPercent(
      { totalUsage: 1500, systemUsage: 3000, onlineCpus: 2 },
      { totalUsage: 500, systemUsage: 1000, onlineCpus: 2 },
    );
    expect(percent).toBe(100);
  });

  it("is zero when the previous sample is empty or time did not pass", () => {
    expect(
      calculateCpuPercent(
        { totalUsage: 100, systemUsage: 100, onlineCpus: 4 },
        { totalUsage: 0, systemUsage: 0, onlineCpus: 4 },
      ),
    ).toBe(0);
  });
});

describe("normalizeContainerStats", () => {
  it("computes cpu and memory percentages from a raw sample", () => {
    const stats = normalizeContainerStats(
      {
        cpu_stats: {
          cpu_usage: { total_usage: 1500 },
          system_cpu_usage: 3000,
          online_cpus: 2,
        },
        precpu_stats: {
          cpu_usage: { total_usage: 500 },
          system_cpu_usage: 1000,
          online_cpus: 2,
        },
        memory_stats: { usage: 50, limit: 200 },
      },
      new Date("2026-12-20T00:00:00Z"),
    );
    expect(stats.cpuPercent).toBe(100);
    expect(stats.memoryPercent).toBe(25);
    expect(stats.memoryUsageBytes).toBe(50);
    expect(stats.updatedAt).toBe("2026-12-20T00:00:00.000Z");
  });
});
