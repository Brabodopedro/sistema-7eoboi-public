import type { Dupla } from "../types";
import { formatMs, padNumero } from "../utils/formatTime";

type Props = {
  dupla: Dupla;
  onRefazer: () => void;
  onSat: () => void;
  onVoltar: () => void;
  pending: boolean;
};

export function ReviewPanel({ dupla, onRefazer, onSat, onVoltar, pending }: Props) {
  const r = dupla.resultado;
  return (
    <section className="mx-auto max-w-xl border border-gold-500/20 bg-arena-900 p-8 text-center">
      <p className="font-display text-2xl tracking-[0.3em] text-gold-500">
        DUPLA #{padNumero(dupla.numero)}
      </p>
      <p className="mt-4 font-display text-4xl font-bold uppercase">{dupla.competidor_1}</p>
      <p className="font-display text-4xl font-bold uppercase">{dupla.competidor_2}</p>
      <div className="mt-8 border border-arena-700 p-5">
        <p className="text-xs tracking-[0.3em] text-stone-500">RESULTADO ATUAL</p>
        {!r ? (
          <p className="mt-2 text-stone-400">Sem resultado</p>
        ) : r.tipo === "SAT" ? (
          <p className="mt-2 font-display text-4xl text-red-400">SAT</p>
        ) : (
          <>
            <p className="mt-2 font-display text-3xl">{r.quantidade_boies} bois</p>
            <p className="font-timer text-3xl text-gold-300">
              {r.tempo_final_ms == null ? "—" : formatMs(r.tempo_final_ms)}
            </p>
          </>
        )}
      </div>
      <div className="mt-8 grid gap-3">
        <button
          type="button"
          disabled={pending}
          onClick={onRefazer}
          className="h-16 bg-gold-500 font-display text-2xl font-bold tracking-[0.2em] text-arena-950"
        >
          REFAZER
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={onSat}
          className="h-16 bg-red-600 font-display text-2xl font-bold tracking-[0.2em] text-white"
        >
          SAT
        </button>
        <button
          type="button"
          onClick={onVoltar}
          className="h-12 font-display tracking-[0.2em] text-stone-400 hover:text-stone-200"
        >
          VOLTAR PARA TABELA
        </button>
      </div>
    </section>
  );
}
