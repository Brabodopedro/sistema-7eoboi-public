import { useEffect, useState } from "react";
import { api } from "../api";
import type { Configuracao } from "../types";
import { shortcutLabel, validateShortcutConflict } from "../utils/keyboard";

type Capturando = "iniciar" | "boi" | "sat" | null;

export function ConfiguracaoPage() {
  const [config, setConfig] = useState<Configuracao | null>(null);
  const [capturando, setCapturando] = useState<Capturando>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void api.obterConfig().then(setConfig).catch((e) => setErro(e.message));
  }, []);

  useEffect(() => {
    if (!capturando) return;
    const handler = (event: KeyboardEvent) => {
      event.preventDefault();
      event.stopPropagation();
      if (event.repeat) return;
      if (["Shift", "Control", "Alt", "Meta"].includes(event.key)) return;
      const label = shortcutLabel(event.code, event.key);
      setConfig((prev) => {
        if (!prev) return prev;
        if (capturando === "iniciar") {
          return { ...prev, iniciar_code: event.code, iniciar_key: label };
        }
        if (capturando === "boi") {
          return { ...prev, boi_passou_code: event.code, boi_passou_key: label };
        }
        return { ...prev, sat_code: event.code, sat_key: label };
      });
      setCapturando(null);
    };
    window.addEventListener("keydown", handler, true);
    return () => window.removeEventListener("keydown", handler, true);
  }, [capturando]);

  async function salvar() {
    if (!config) return;
    const conflito = validateShortcutConflict([
      { code: config.iniciar_code, label: config.iniciar_key, nome: "INICIAR" },
      { code: config.boi_passou_code, label: config.boi_passou_key, nome: "BOI PASSOU" },
      { code: config.sat_code, label: config.sat_key, nome: "SAT" },
    ]);
    if (conflito) {
      setErro(conflito);
      setOk(null);
      return;
    }
    setSaving(true);
    setErro(null);
    try {
      const saved = await api.salvarConfig(config);
      setConfig(saved);
      setOk("Atalhos salvos.");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao salvar");
    } finally {
      setSaving(false);
    }
  }

  if (!config) return <p className="text-stone-400">Carregando...</p>;

  return (
    <section className="mx-auto max-w-xl border border-gold-500/20 bg-arena-900 p-8">
      <h2 className="font-display text-3xl tracking-[0.18em] text-gold-400">CONFIGURAÇÃO</h2>
      <p className="mt-2 text-sm text-stone-500">
        Atalhos globais da cronometragem. Clique em alterar e pressione a tecla.
      </p>

      <AtalhoLinha
        titulo="INICIAR"
        label={config.iniciar_key}
        capturando={capturando === "iniciar"}
        onAlterar={() => setCapturando("iniciar")}
      />
      <AtalhoLinha
        titulo="BOI PASSOU"
        label={config.boi_passou_key}
        capturando={capturando === "boi"}
        onAlterar={() => setCapturando("boi")}
      />
      <AtalhoLinha
        titulo="SAT"
        label={config.sat_key}
        capturando={capturando === "sat"}
        onAlterar={() => setCapturando("sat")}
      />

      {erro ? <p className="mt-4 text-red-400">{erro}</p> : null}
      {ok ? <p className="mt-4 text-emerald-400">{ok}</p> : null}

      <button
        type="button"
        disabled={saving || Boolean(capturando)}
        onClick={() => void salvar()}
        className="mt-8 w-full bg-gold-500 py-3 font-display text-xl font-bold tracking-[0.22em] text-arena-950 disabled:opacity-40"
      >
        SALVAR
      </button>
    </section>
  );
}

function AtalhoLinha({
  titulo,
  label,
  capturando,
  onAlterar,
}: {
  titulo: string;
  label: string;
  capturando: boolean;
  onAlterar: () => void;
}) {
  return (
    <div className="mt-8 flex items-center justify-between border-b border-arena-700 pb-4">
      <div>
        <p className="font-display text-xl tracking-[0.2em]">{titulo}</p>
        <p className="font-timer text-2xl text-gold-300">
          {capturando ? "PRESSIONE UMA TECLA..." : label}
        </p>
      </div>
      <button
        type="button"
        onClick={onAlterar}
        className="border border-gold-500/40 px-4 py-2 font-display tracking-[0.16em] text-gold-300"
      >
        ALTERAR
      </button>
    </div>
  );
}
