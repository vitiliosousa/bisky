import { afterEach, describe, expect, it, vi } from "vitest";
import { dataLocal, hoje, maisDias } from "../lib/format";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("datas em Moçambique (UTC+2)", () => {
  it("logo após a meia-noite já é o dia (e o mês) novo", () => {
    vi.stubEnv("TZ", "Africa/Maputo");
    vi.useFakeTimers({ now: new Date("2026-11-30T22:30:00Z") }); // 00h30 de 1/12 em Maputo
    expect(hoje()).toBe("2026-12-01");
    expect(maisDias(hoje(), 30)).toBe("2026-12-31");
  });

  it("uma validade guardada à meia-noite UTC mantém o mesmo dia", () => {
    vi.stubEnv("TZ", "Africa/Maputo");
    expect(dataLocal(new Date("2026-12-07T00:00:00Z"))).toBe("2026-12-07");
  });
});
