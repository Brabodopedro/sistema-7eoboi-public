export type DestinoAposSalvar = { tipo: "tabela" } | { tipo: "proxima"; id: string };

export function decidirAposSalvar(args: {
  modo: "EXECUCAO" | "REVISAO";
  irParaRevisao: boolean;
  proximaDuplaId: string | null;
}): DestinoAposSalvar {
  if (args.modo === "REVISAO" || args.irParaRevisao || !args.proximaDuplaId) {
    return { tipo: "tabela" };
  }
  return { tipo: "proxima", id: args.proximaDuplaId };
}

export function indiceDupla(duplas: { id: string }[], id: string): number {
  return duplas.findIndex((d) => d.id === id);
}
