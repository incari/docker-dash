import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CommandPalette } from "../CommandPalette";
import type { DockerContainer, Host, Shortcut } from "../../types";

const shortcut = {
  id: 1,
  host_id: 1,
  display_name: "Codec Forge",
  description: null,
  url: null,
  port: 8099,
  icon: "Server",
  icon_type: "lucide",
  container_id: null,
  container_name: "codec-forge",
  container_match_name: "codec-forge",
  position: 0,
  is_favorite: true,
  section_id: null,
  compose_project: null,
} as unknown as Shortcut;

const container = {
  id: "abc123",
  hostId: 1,
  hostName: "local",
  name: "nginx",
  state: "running",
  status: "Up 2 hours",
  image: "nginx:latest",
  ports: [],
  composeProject: null,
  composeService: null,
} as unknown as DockerContainer;

const host = {
  id: 1,
  name: "local",
  type: "local",
  url: null,
  hostname: null,
  color: null,
  position: 0,
  enabled: true,
  status: {
    online: true,
    checked_at: "2026-12-20T00:00:00Z",
    container_count: 1,
    error: null,
    error_code: null,
    failures: 0,
    retry_after: null,
  },
} as unknown as Host;

function setup() {
  const props = {
    open: true,
    onClose: vi.fn(),
    shortcuts: [shortcut],
    containers: [container],
    hosts: [host],
    tailscaleIP: null,
    isEditMode: false,
    onGoDashboard: vi.fn(),
    onGoShortcuts: vi.fn(),
    onGoSettings: vi.fn(),
    onAddShortcut: vi.fn(),
    onToggleEditMode: vi.fn(),
    onSelectContainer: vi.fn(),
  };
  render(<CommandPalette {...props} />);
  return props;
}

describe("CommandPalette", () => {
  it("lists shortcuts, containers and actions", async () => {
    setup();
    expect(await screen.findByText("Codec Forge")).toBeInTheDocument();
    expect(screen.getByText("nginx")).toBeInTheDocument();
  });

  it("filters by query and opens the container drawer result with Enter", async () => {
    const user = userEvent.setup();
    const props = setup();
    const input = await screen.findByPlaceholderText(/Search shortcuts/i);
    await user.type(input, "nginx");
    expect(screen.queryByText("Codec Forge")).not.toBeInTheDocument();
    await user.keyboard("{Enter}");
    expect(props.onSelectContainer).toHaveBeenCalledWith(container);
    expect(props.onClose).toHaveBeenCalled();
  });
});
