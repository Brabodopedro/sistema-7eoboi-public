import { useEffect, useRef } from "react";

type Props = {
  open: boolean;
  onEscolher: (n: number) => void;
  onCancelar: () => void;
};

export function PrimeiroBoiPrompt({ open, onEscolher, onCancelar }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-lg border border-gold-500/30 bg-arena-900 p-8 shadow-2xl">
        <p className="font-display text-center text-3xl font-bold tracking-[0.2em] text-gold-300">
          QUAL FOI O PRIMEIRO BOI?
        </p>
        <input
          ref={inputRef}
          type="number"
          min={0}
          max={9}
          aria-label="Primeiro boi"
          className="mt-6 w-full border border-arena-500 bg-arena-950 px-4 py-3 text-center font-timer text-3xl text-gold-300 outline-none"
          onKeyDown={(event) => {
            if (event.key >= "0" && event.key <= "9") {
              event.preventDefault();
              onEscolher(Number(event.key));
            }
          }}
        />
        <div className="mt-6 grid grid-cols-5 gap-3">
          {Array.from({ length: 10 }, (_, n) => (
            <button
              key={n}
              type="button"
              onClick={() => onEscolher(n)}
              className="h-16 bg-arena-700 font-display text-2xl font-bold text-stone-100 hover:bg-gold-500 hover:text-arena-950"
            >
              {n}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onCancelar}
          className="mt-6 w-full py-2 text-sm uppercase tracking-widest text-stone-500 hover:text-stone-300"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}
