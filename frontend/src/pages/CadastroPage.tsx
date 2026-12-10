import { type FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { ConfirmDialog } from "../components/ConfirmDialog";
import type { Prova } from "../types";
import { formatDate, statusLabel } from "../utils/formatTime";

export function CadastroPage() {
  const navigate = useNavigate();
  const [provas, setProvas] = useState<Prova[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [nome, setNome] = useState("");
  const [data, setData] = useState(() => new Date().toISOString().slice(0, 10));
  const [tempoSegundos, setTempoSegundos] = useState(60);
  const [saving, setSaving] = useState(false);
  const [excluirAlvo, setExcluirAlvo] = useState<Prova | null>(null);

  async function carregar() {
    try {
      setProvas(await api.listarProvas());
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao carregar provas");
    }
  }

  useEffect(() => {
    void carregar();
  }, []);

  async function criar(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setErro(null);
    try {
      await api.criarProva({
        nome,
        data,
        tempo_maximo_ms: tempoSegundos * 1000,
      });
      setNome("");
      setTempoSegundos(60);
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao criar prova");
    } finally {
      setSaving(false);
    }
  }

  async function iniciar(prova: Prova) {
    setSaving(true);
    setErro(null);
    try {
      await api.iniciarProva(prova.id);
      navigate("/prova");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao iniciar prova");
    } finally {
      setSaving(false);
    }
  }

  async function finalizar(prova: Prova) {
    setSaving(true);
    setErro(null);
    try {
      await api.finalizarProva(prova.id);
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao finalizar prova");
    } finally {
      setSaving(false);
    }
  }

  async function confirmarExclusao() {
    if (!excluirAlvo) return;
    setSaving(true);
    setErro(null);
    try {
      await api.excluirProva(excluirAlvo.id);
      setExcluirAlvo(null);
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao excluir prova");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
      <form onSubmit={criar} className="h-fit border border-gold-500/20 bg-arena-900 p-5">
        <h2 className="font-display text-2xl tracking-[0.18em] text-gold-400">NOVA PROVA</h2>
        <label className="mt-4 block text-xs tracking-[0.2em] text-stone-500">NOME</label>
        <input
          required
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          className="mt-1 w-full border border-arena-700 bg-arena-950 px-3 py-2 outline-none"
          placeholder="Etapa Agosto 2026"
        />
        <label className="mt-4 block text-xs tracking-[0.2em] text-stone-500">DATA</label>
        <input
          required
          type="date"
          value={data}
          onChange={(e) => setData(e.target.value)}
          className="mt-1 w-full border border-arena-700 bg-arena-950 px-3 py-2 outline-none"
        />
        <label className="mt-4 block text-xs tracking-[0.2em] text-stone-500">
          TEMPO MÁXIMO (s)
        </label>
        <input
          required
          type="number"
          min={1}
          value={tempoSegundos}
          onChange={(e) => setTempoSegundos(Number(e.target.value))}
          className="mt-1 w-full border border-arena-700 bg-arena-950 px-3 py-2 outline-none"
        />
        {erro ? <p className="mt-3 text-sm text-red-400">{erro}</p> : null}
        <button
          disabled={saving}
          className="mt-5 w-full bg-gold-500 py-3 font-display text-lg font-bold tracking-[0.2em] text-arena-950"
        >
          CRIAR
        </button>
      </form>

      <div className="border border-gold-500/20 bg-arena-900">
        <div className="border-b border-gold-500/20 px-5 py-4 font-display text-2xl tracking-[0.18em] text-gold-400">
          PROVAS
        </div>
        <ul>
          {provas.length === 0 ? (
            <li className="px-5 py-8 text-stone-500">Nenhuma prova cadastrada.</li>
          ) : (
            provas.map((prova) => {
              const ativa = prova.status === "EM_EXECUCAO" || prova.status === "EM_REVISAO";
              return (
                <li
                  key={prova.id}
                  className="flex items-center justify-between gap-4 border-b border-arena-800 px-5 py-4"
                >
                  <div>
                    <p className="font-display text-xl uppercase">{prova.nome}</p>
                    <p className="text-sm text-stone-500">
                      {formatDate(prova.data)} · {statusLabel(prova.status)} · {prova.total_duplas}{" "}
                      duplas
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {ativa ? (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void finalizar(prova)}
                        className="border border-gold-500/40 px-4 py-2 font-display tracking-[0.16em] text-gold-300 disabled:opacity-40"
                      >
                        FINALIZAR
                      </button>
                    ) : prova.total_duplas > 0 ? (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void iniciar(prova)}
                        className="bg-emerald-600 px-4 py-2 font-display tracking-[0.16em] text-white disabled:opacity-40"
                      >
                        INICIAR
                      </button>
                    ) : null}
                    <Link
                      to={`/cadastro/${prova.id}`}
                      className="border border-gold-500/40 px-4 py-2 font-display tracking-[0.16em] text-gold-300"
                    >
                      ABRIR
                    </Link>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => setExcluirAlvo(prova)}
                      className="border border-red-500/50 px-4 py-2 font-display tracking-[0.16em] text-red-400 disabled:opacity-40"
                    >
                      EXCLUIR
                    </button>
                  </div>
                </li>
              );
            })
          )}
        </ul>
      </div>

      {excluirAlvo ? (
        <ConfirmDialog
          titulo="EXCLUIR PROVA?"
          mensagem={`Tem certeza que deseja excluir "${excluirAlvo.nome}"? A prova, as duplas e todos os resultados serão apagados. Esta ação não pode ser desfeita.`}
          pending={saving}
          onCancelar={() => setExcluirAlvo(null)}
          onConfirmar={() => void confirmarExclusao()}
        />
      ) : null}
    </div>
  );
}
