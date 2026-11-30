import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { indexedDBTailscale } from "../indexedDB";

/**
 * Just enough IndexedDB to reproduce its commit timing: a transaction commits
 * on the next task once its requests are queued, and fires `oncomplete` only if
 * a handler is attached by then - exactly as a browser does. A save that
 * attaches its handler after an `await` therefore never settles.
 */
function installFakeIndexedDB() {
  const stores = new Map<string, Map<unknown, unknown>>();
  const storeFor = (name: string) => {
    if (!stores.has(name)) stores.set(name, new Map());
    return stores.get(name)!;
  };
  const keyOf = (name: string, value: any) =>
    name === "metadata" ? value.key : value.id;

  const db = {
    objectStoreNames: { contains: () => true },
    close: () => {},
    transaction: (name: string) => {
      const tx: any = { oncomplete: null, onerror: null, error: null };
      const pending: Array<() => void> = [];
      tx.objectStore = () => ({
        clear: () => pending.push(() => storeFor(name).clear()),
        put: (v: any) => pending.push(() => storeFor(name).set(keyOf(name, v), v)),
        add: (v: any) => pending.push(() => storeFor(name).set(keyOf(name, v), v)),
        get: (key: unknown) => {
          const req: any = {};
          setTimeout(() => {
            req.result = storeFor(name).get(key);
            req.onsuccess?.();
          });
          return req;
        },
      });
      setTimeout(() => {
        pending.forEach((op) => op());
        tx.oncomplete?.();
      });
      return tx;
    },
  };

  vi.stubGlobal("indexedDB", {
    open: () => {
      const req: any = { result: db };
      setTimeout(() => req.onsuccess?.());
      return req;
    },
  });
  return stores;
}

const settlesWithin = <T>(promise: Promise<T>, ms: number) =>
  Promise.race([
    promise.then(() => "settled"),
    new Promise((resolve) => setTimeout(() => resolve("hung"), ms)),
  ]);

describe("indexedDBTailscale", () => {
  let stores: Map<string, Map<unknown, unknown>>;

  beforeEach(() => {
    stores = installFakeIndexedDB();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("save settles, so the fetcher waiting on it can return the IP", async () => {
    const info = { available: true, enabled: false, ip: "100.64.0.1" };

    expect(await settlesWithin(indexedDBTailscale.save(info), 200)).toBe(
      "settled",
    );
    expect(stores.get("tailscale")?.get(1)).toEqual({ id: 1, ...info });
    expect(stores.get("metadata")?.has("tailscale_last_update")).toBe(true);
  });

  it("reads back what it saved, without the storage id", async () => {
    const info = { available: true, enabled: false, ip: "100.64.0.1" };
    await indexedDBTailscale.save(info);

    expect(await indexedDBTailscale.get()).toEqual(info);
  });
});
