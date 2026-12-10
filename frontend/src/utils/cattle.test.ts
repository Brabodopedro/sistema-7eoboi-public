import { describe, expect, it } from "vitest";
import { atingiuLimiteBois, calcularUltimoBoi } from "./cattle";

describe("calcularUltimoBoi", () => {
  it("7 e 5 = 1", () => {
    expect(calcularUltimoBoi(7, 5)).toBe(1);
  });

  it("9 e 2 = 0", () => {
    expect(calcularUltimoBoi(9, 2)).toBe(0);
  });

  it("10 bois fecha o ciclo: 7 e 10 = 6", () => {
    expect(calcularUltimoBoi(7, 10)).toBe(6);
  });
});

describe("limite de bois", () => {
  it("10 bois encerra a passada", () => {
    expect(atingiuLimiteBois(9)).toBe(false);
    expect(atingiuLimiteBois(10)).toBe(true);
    expect(atingiuLimiteBois(11)).toBe(true);
  });
});
