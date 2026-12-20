import { describe, expect, it } from "vitest";
import { stripDockerLogHeaders } from "../dockerLogs.js";

function frame(stream: number, text: string): Buffer {
  const payload = Buffer.from(text, "utf8");
  const header = Buffer.alloc(8);
  header[0] = stream;
  header.writeUInt32BE(payload.length, 4);
  return Buffer.concat([header, payload]);
}

describe("stripDockerLogHeaders", () => {
  it("strips stdout and stderr frames, preserving order", () => {
    const input = Buffer.concat([
      frame(1, "hello "),
      frame(2, "oops "),
      frame(1, "world\n"),
    ]);
    expect(stripDockerLogHeaders(input)).toBe("hello oops world\n");
  });

  it("returns short plain text unchanged", () => {
    expect(stripDockerLogHeaders(Buffer.from("plain\n"))).toBe("plain\n");
  });

  it("falls back to raw text when a frame is truncated", () => {
    const truncated = frame(1, "hello world").subarray(0, 10);
    expect(stripDockerLogHeaders(Buffer.from(truncated))).toBe(
      truncated.toString("utf8"),
    );
  });
});
