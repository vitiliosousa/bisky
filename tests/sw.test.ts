import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

const APP = "https://app.example.test";
const API = "https://api.example.test";

/** Carrega o public/sw.js num ambiente falso e devolve os seus listeners. */
function carregar() {
  const listeners: Record<string, (event: unknown) => void> = {};
  const apagadas: string[] = [];
  const cache = { match: async () => undefined, put: async () => undefined, addAll: async () => undefined };
  runInNewContext(readFileSync(new URL("../public/sw.js", import.meta.url), "utf8"), {
    URL,
    fetch: async () => ({ ok: true, clone: () => ({}) }),
    caches: {
      open: async () => cache,
      keys: async () => ["bisky-v1", "bisky-v2"],
      delete: async (k: string) => apagadas.push(k),
      match: async () => undefined,
    },
    self: {
      location: new URL(APP),
      addEventListener: (tipo: string, fn: (event: unknown) => void) => (listeners[tipo] = fn),
      skipWaiting: () => undefined,
      clients: { claim: () => undefined },
    },
  });
  return { listeners, apagadas };
}

/** true se o service worker intercepta o pedido (logo, pode usar a cache). */
function intercepta(url: string, method = "GET", mode = "cors") {
  let sim = false;
  carregar().listeners.fetch({ request: { url, method, mode }, respondWith: () => (sim = true) });
  return sim;
}

describe("service worker", () => {
  it.each([
    `${API}/auth/me`,
    `${API}/admin/empresas`,
    `${API}/api/bootstrap`,
    `${APP}/auth/me`,
    `${APP}/admin/empresas`,
    `${APP}/api/icon`,
    `${APP}/dashboard?_rsc=abc`,
  ])("não intercepta %s", (url) => {
    expect(intercepta(url)).toBe(false);
  });

  it("não intercepta escritas", () => {
    expect(intercepta(`${APP}/logobisky.svg`, "POST")).toBe(false);
  });

  it.each([`${APP}/_next/static/chunks/a.js`, `${APP}/logobisky.svg`, `${APP}/manifest.json`])(
    "usa a cache para o estático %s",
    (url) => {
      expect(intercepta(url)).toBe(true);
    },
  );

  it("mantém o fallback offline na navegação", () => {
    expect(intercepta(`${APP}/dashboard`, "GET", "navigate")).toBe(true);
  });

  it("apaga a cache antiga ao activar", async () => {
    const { listeners, apagadas } = carregar();
    let espera: Promise<unknown> = Promise.resolve();
    listeners.activate({ waitUntil: (p: Promise<unknown>) => (espera = p) });
    await espera;
    expect(apagadas).toEqual(["bisky-v1"]);
  });
});
