import { describe, expect, it } from "vitest";
import { formatarResultadoAtual } from "./formatTime";

describe("formatarResultadoAtual", () => {
  it("não mostra nada sem resultado", () => {
    expect(formatarResultadoAtual(null)).toEqual({ tipo: "vazio" });
  });

  it("mostra SAT", () => {
    expect(
      formatarResultadoAtual({
        tipo: "SAT",
        quantidade_boies: null,
        tempo_final_ms: null,
      }),
    ).toEqual({ tipo: "SAT" });
  });

  it("mostra bois e tempo da dupla anterior", () => {
    expect(
      formatarResultadoAtual({
        tipo: "NORMAL",
        quantidade_boies: 5,
        tempo_final_ms: 48421,
      }),
    ).toEqual({ tipo: "NORMAL", bois: "5", tempo: "48.421" });
  });
});
