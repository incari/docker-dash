/**
 * A render that throws must not take the page with it.
 *
 * React unmounts the entire tree when a render throws, so before this boundary
 * existed a single malformed shortcut left a white screen whose only way out
 * was a reload the user had to think of themselves.
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ErrorBoundary,
  isChunkLoadError,
  shouldAutoReloadOnChunkError,
} from "../ErrorBoundary";

let shouldThrow = true;

function Explodes() {
  if (shouldThrow) {
    throw new Error("Cannot read properties of undefined (reading 'ports')");
  }
  return <p>the view</p>;
}

beforeEach(() => {
  shouldThrow = true;
  // React logs the caught error itself; the test does not need the noise.
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ErrorBoundary", () => {
  it("shows what went wrong instead of nothing at all", () => {
    render(
      <ErrorBoundary>
        <Explodes />
      </ErrorBoundary>,
    );

    expect(
      screen.getByText("This part of the dashboard stopped working"),
    ).toBeInTheDocument();
    // The actual message, because "something went wrong" helps nobody report a
    // bug.
    expect(
      screen.getByText(/Cannot read properties of undefined/),
    ).toBeInTheDocument();
  });

  it("leaves everything outside it alone", () => {
    render(
      <div>
        <header>the header</header>
        <ErrorBoundary>
          <Explodes />
        </ErrorBoundary>
      </div>,
    );

    // The point of scoping the boundary to the views: there is still somewhere
    // to navigate to.
    expect(screen.getByText("the header")).toBeInTheDocument();
  });

  it("recognises stale-chunk failures across browser wordings", () => {
    expect(
      isChunkLoadError(
        new Error(
          "Failed to fetch dynamically imported module: http://x/assets/ShortcutModal-abc.js",
        ),
      ),
    ).toBe(true);
    expect(
      isChunkLoadError(new Error("Error loading dynamically imported module")),
    ).toBe(true);
    expect(
      isChunkLoadError(new Error("Importing a module script failed.")),
    ).toBe(true);
    expect(isChunkLoadError(new Error("Cannot read properties of undefined"))).toBe(
      false,
    );
  });

  it("reloads at most once per cooldown so a missing chunk cannot loop", () => {
    const data = new Map<string, string>();
    const storage = {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => {
        data.set(k, v);
      },
    };
    const t0 = 1_000_000;
    expect(shouldAutoReloadOnChunkError(storage, t0)).toBe(true);
    expect(shouldAutoReloadOnChunkError(storage, t0 + 5_000)).toBe(false);
    expect(shouldAutoReloadOnChunkError(storage, t0 + 31_000)).toBe(true);
    expect(shouldAutoReloadOnChunkError(null, t0)).toBe(false);
  });

  it("can be told to try again once the cause is gone", async () => {
    const user = userEvent.setup();
    render(
      <ErrorBoundary>
        <Explodes />
      </ErrorBoundary>,
    );

    shouldThrow = false;
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(screen.getByText("the view")).toBeInTheDocument();
  });
});
