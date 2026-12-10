import type { Dupla, Prova } from "../types";
import { formatMs, padNumero } from "../utils/formatTime";

type Props = {
  prova: Prova;
  duplas: Dupla[];
  onSelecionar: (dupla: Dupla) => void;
  onFinalizarProva: () => void;
  pending: boolean;
};

function resultadoCelulas(dupla: Dupla) {
  const r = dupla.resultado;
  if (!r) return { bois: "—", tempo: "—" };
  if (r.tipo === "SAT") return { bois: "SAT", tempo: "—" };
  return {
    bois: String(r.quantidade_boies ?? "—"),
    tempo: r.tempo_final_ms == null ? "—" : formatMs(r.tempo_final_ms),
  };
}

export function ResultsTable({ prova, duplas, onSelecionar, onFinalizarProva, pending }: Props) {
  return (
    <section className="border border-gold-500/20 bg-arena-900">
      <div className="flex items-center justify-between border-b border-gold-500/20 px-6 py-4">
        <div>
          <h2 className="font-display text-3xl font-bold tracking-[0.12em] text-gold-300 uppercase">
            {prova.nome}
          </h2>
          <p className="text-sm text-stone-500">Tabela final · revisão</p>
        </div>
        <button
          type="button"
          disabled={pending}
          onClick={onFinalizarProva}
          className="bg-gold-500 px-5 py-3 font-display text-lg font-bold tracking-[0.16em] text-arena-950 disabled:opacity-40"
        >
          FINALIZAR PROVA
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left">
          <thead className="font-display tracking-[0.18em] text-stone-500">
            <tr className="border-b border-arena-700">
              <th className="px-4 py-3">Nº</th>
              <th className="px-4 py-3">Competidores</th>
              <th className="px-4 py-3">Cavalos</th>
              <th className="px-4 py-3">Bois</th>
              <th className="px-4 py-3">Tempo</th>
            </tr>
          </thead>
          <tbody>
            {duplas.map((dupla) => {
              const cel = resultadoCelulas(dupla);
              return (
                <tr
                  key={dupla.id}
                  onClick={() => onSelecionar(dupla)}
                  className="cursor-pointer border-b border-arena-800 hover:bg-arena-800"
                >
                  <td className="px-4 py-3 font-timer">{padNumero(dupla.numero)}</td>
                  <td className="px-4 py-3">
                    {dupla.competidor_1} / {dupla.competidor_2}
                  </td>
                  <td className="px-4 py-3 text-stone-400">
                    {[dupla.cavalo_1, dupla.cavalo_2].filter(Boolean).join(" / ") || "—"}
                  </td>
                  <td className="px-4 py-3 font-display text-lg">{cel.bois}</td>
                  <td className="px-4 py-3 font-timer">{cel.tempo}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
