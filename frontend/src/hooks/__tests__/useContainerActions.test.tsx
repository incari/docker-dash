import { renderHook, act } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { useContainerActions } from "../useContainerActions";
import { containersApi } from "../../services/api";

vi.mock("../../services/api", () => ({
  containersApi: {
    start: vi.fn(),
    stop: vi.fn(),
    restart: vi.fn(),
  },
}));

describe("useContainerActions", () => {
  beforeEach(() => vi.clearAllMocks());

  it("reports a failed start with the server's reason, and still refreshes", async () => {
    (containersApi.start as any).mockRejectedValue({
      response: { data: { error: "permission denied" } },
    });
    const onRefresh = vi.fn();
    const feedback = { onSuccess: vi.fn(), onError: vi.fn() };
    const { result } = renderHook(() => useContainerActions(onRefresh, feedback));

    await act(() => result.current.handleStart(2, "abc"));

    expect(containersApi.start).toHaveBeenCalledWith(2, "abc");
    expect(feedback.onError).toHaveBeenCalledWith("start", "permission denied");
    expect(feedback.onSuccess).not.toHaveBeenCalled();
    expect(onRefresh).toHaveBeenCalled();
  });

  it("confirms a stop only after the confirmation runs", async () => {
    (containersApi.stop as any).mockResolvedValue({});
    const feedback = { onSuccess: vi.fn(), onError: vi.fn() };
    const { result } = renderHook(() => useContainerActions(vi.fn(), feedback));

    let confirm: (() => Promise<void>) | undefined;
    result.current.handleStop(1, "abc", (onConfirm) => {
      confirm = onConfirm;
    });
    expect(containersApi.stop).not.toHaveBeenCalled();

    await act(() => confirm!());
    expect(feedback.onSuccess).toHaveBeenCalledWith("stop");
  });
});
