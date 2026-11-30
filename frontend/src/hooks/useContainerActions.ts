import { useCallback } from "react";
import { containersApi } from "../services/api";

/**
 * Starting, stopping and restarting containers.
 *
 * Every action names the server as well as the container: Docker IDs are only
 * unique within one daemon, so two servers can hand out the same ID and the
 * dashboard has to say which machine it means.
 */
interface ContainerActions {
  handleStart: (hostId: number, id: string) => Promise<void>;
  handleStop: (
    hostId: number,
    id: string,
    showConfirm: (onConfirm: () => Promise<void>) => void,
  ) => void;
  handleRestart: (hostId: number, id: string) => Promise<void>;
}

/** How an action reports back; without it a failure only reached the console. */
export interface ContainerActionFeedback {
  onSuccess: (action: ContainerAction) => void;
  onError: (action: ContainerAction, message: string) => void;
}

export type ContainerAction = "start" | "stop" | "restart";

function errorMessage(err: unknown): string {
  const anyErr = err as {
    response?: { data?: { error?: string } };
    message?: string;
  };
  return anyErr?.response?.data?.error || anyErr?.message || String(err);
}

export function useContainerActions(
  onRefresh: () => void,
  feedback?: ContainerActionFeedback,
): ContainerActions {
  const run = useCallback(
    async (action: ContainerAction, request: () => Promise<unknown>) => {
      try {
        await request();
        feedback?.onSuccess(action);
      } catch (err) {
        console.error(`Failed to ${action} container:`, err);
        feedback?.onError(action, errorMessage(err));
      } finally {
        // Refresh either way: a failed stop may still have changed the state.
        onRefresh();
      }
    },
    [onRefresh, feedback],
  );

  const handleStart = useCallback(
    (hostId: number, id: string) =>
      run("start", () => containersApi.start(hostId, id)),
    [run],
  );

  const handleStop = useCallback(
    (
      hostId: number,
      id: string,
      showConfirm: (onConfirm: () => Promise<void>) => void,
    ) => {
      showConfirm(() => run("stop", () => containersApi.stop(hostId, id)));
    },
    [run],
  );

  const handleRestart = useCallback(
    (hostId: number, id: string) =>
      run("restart", () => containersApi.restart(hostId, id)),
    [run],
  );

  return {
    handleStart,
    handleStop,
    handleRestart,
  };
}
