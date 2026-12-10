import { type FormEvent, useState } from "react";
import type { Dupla } from "../types";

type Props = {
  dupla: Dupla;
  pending?: boolean;
  onCancelar: () => void;
  onSalvar: (dados: {
    numero: number;
    competidor_1: string;
    competidor_2: string;
    cavalo_1: string;
    cavalo_2: string;
  }) => void;
};

export function DuplaEditDialog({ dupla, pending = false, onCancelar, onSalvar }: Props) {
  const [numero, setNumero] = useState(String(dupla.numero));
  const [competidor1, setCompetidor1] = useState(dupla.competidor_1);
  const [competidor2, setCompetidor2] = useState(dupla.competidor_2);
  const [cavalo1, setCavalo1] = useState(dupla.cavalo_1 ?? "");
  const [cavalo2, setCavalo2] = useState(dupla.cavalo_2 ?? "");

  function submit(event: FormEvent) {
    event.preventDefault();
    onSalvar({
      numero: Number(numero),
      competidor_1: competidor1.trim(),
      competidor_2: competidor2.trim(),
      cavalo_1: cavalo1.trim(),
      cavalo_2: cavalo2.trim(),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-lg border border-gold-500/30 bg-arena-900 p-8"
      >
        <p className="font-display text-center text-2xl font-bold tracking-[0.16em] text-gold-300">
          EDITAR DUPLA
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="block text-xs tracking-[0.2em] text-stone-500 sm:col-span-2">
            NÚMERO
            <input
              required
              type="number"
              min={1}
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              className="mt-1 w-full border border-arena-700 bg-arena-950 px-3 py-2 text-base tracking-normal text-stone-100 outline-none"
            />
          </label>
          <label className="block text-xs tracking-[0.2em] text-stone-500">
            COMPETIDOR 1
            <input
              required
              value={competidor1}
              onChange={(e) => setCompetidor1(e.target.value)}
              className="mt-1 w-full border border-arena-700 bg-arena-950 px-3 py-2 text-base tracking-normal text-stone-100 outline-none"
            />
          </label>
          <label className="block text-xs tracking-[0.2em] text-stone-500">
            COMPETIDOR 2
            <input
              required
              value={competidor2}
              onChange={(e) => setCompetidor2(e.target.value)}
              className="mt-1 w-full border border-arena-700 bg-arena-950 px-3 py-2 text-base tracking-normal text-stone-100 outline-none"
            />
          </label>
          <label className="block text-xs tracking-[0.2em] text-stone-500">
            CAVALO 1
            <input
              value={cavalo1}
              onChange={(e) => setCavalo1(e.target.value)}
              className="mt-1 w-full border border-arena-700 bg-arena-950 px-3 py-2 text-base tracking-normal text-stone-100 outline-none"
            />
          </label>
          <label className="block text-xs tracking-[0.2em] text-stone-500">
            CAVALO 2
            <input
              value={cavalo2}
              onChange={(e) => setCavalo2(e.target.value)}
              className="mt-1 w-full border border-arena-700 bg-arena-950 px-3 py-2 text-base tracking-normal text-stone-100 outline-none"
            />
          </label>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={pending}
            onClick={onCancelar}
            className="h-12 bg-arena-700 font-display tracking-[0.16em] disabled:opacity-40"
          >
            CANCELAR
          </button>
          <button
            type="submit"
            disabled={pending}
            className="h-12 bg-gold-500 font-display tracking-[0.16em] text-arena-950 disabled:opacity-40"
          >
            SALVAR
          </button>
        </div>
      </form>
    </div>
  );
}
