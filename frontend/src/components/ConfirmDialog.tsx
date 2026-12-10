type Props = {
  titulo: string;
  mensagem: string;
  confirmarLabel?: string;
  onConfirmar: () => void;
  onCancelar: () => void;
  pending?: boolean;
};

export function ConfirmDialog({
  titulo,
  mensagem,
  confirmarLabel = "EXCLUIR",
  onConfirmar,
  onCancelar,
  pending = false,
}: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-md border border-gold-500/30 bg-arena-900 p-8">
        <p className="font-display text-center text-2xl font-bold tracking-[0.16em] text-gold-300">
          {titulo}
        </p>
        <p className="mt-4 text-center text-stone-300">{mensagem}</p>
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
            type="button"
            disabled={pending}
            onClick={onConfirmar}
            className="h-12 bg-red-600 font-display tracking-[0.16em] text-white disabled:opacity-40"
          >
            {confirmarLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
