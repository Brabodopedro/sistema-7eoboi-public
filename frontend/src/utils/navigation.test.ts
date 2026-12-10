import { describe, expect, it } from "vitest";
import { decidirAposSalvar } from "./navigation";

describe("avanço automático", () => {
  it("após salvar a dupla 15 abre a 16", () => {
    const destino = decidirAposSalvar({
      modo: "EXECUCAO",
      irParaRevisao: false,
      proximaDuplaId: "dupla-16",
    });
    expect(destino).toEqual({ tipo: "proxima", id: "dupla-16" });
  });

  it("última dupla vai para a tabela final", () => {
    const destino = decidirAposSalvar({
      modo: "EXECUCAO",
      irParaRevisao: true,
      proximaDuplaId: null,
    });
    expect(destino).toEqual({ tipo: "tabela" });
  });

  it("revisão volta para a tabela e não avança", () => {
    const destino = decidirAposSalvar({
      modo: "REVISAO",
      irParaRevisao: false,
      proximaDuplaId: "dupla-33",
    });
    expect(destino).toEqual({ tipo: "tabela" });
  });
});
