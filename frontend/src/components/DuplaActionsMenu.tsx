import { padNumero } from "../utils/formatTime";

type Props = {
  aberto: boolean;
  numero: number;
  temResultado: boolean;
  pending?: boolean;
  onToggle: () => void;
  onEditar: () => void;
  onResetar: () => void;
  onExcluir: () => void;
};

export function DuplaActionsMenu({
  aberto,
  numero,
  temResultado,
  pending = false,
  onToggle,
  onEditar,
  onResetar,
  onExcluir,
}: Props) {
  return (
    <>
      <button
        type="button"
        disabled={pending}
        onClick={onToggle}
        className="border border-gold-500/40 px-3 py-2 font-display tracking-[0.16em] text-gold-300 disabled:opacity-40"
      >
        AÇÕES
      </button>
      {aberto ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md border border-gold-500/30 bg-arena-900 p-8">
            <p className="font-display text-center text-2xl font-bold tracking-[0.16em] text-gold-300">
              AÇÕES
            </p>
            <p className="mt-2 text-center text-stone-400">Dupla {padNumero(numero)}</p>
            <div className="mt-8 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={pending}
                onClick={onEditar}
                className="h-14 bg-arena-700 font-display tracking-[0.16em] disabled:opacity-40"
              >
                EDITAR
              </button>
              <button
                type="button"
                disabled={pending || !temResultado}
                onClick={onResetar}
                className="h-14 bg-arena-700 font-display tracking-[0.16em] disabled:opacity-40"
              >
                RESETAR
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={onExcluir}
                className="col-span-2 h-14 bg-red-600 font-display tracking-[0.16em] text-white disabled:opacity-40"
              >
                EXCLUIR
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={onToggle}
                className="col-span-2 h-12 border border-arena-700 font-display tracking-[0.16em] text-stone-400 disabled:opacity-40"
              >
                FECHAR
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
