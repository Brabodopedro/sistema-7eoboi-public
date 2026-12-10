import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { DuplaActionsMenu } from "../components/DuplaActionsMenu";
import { DuplaEditDialog } from "../components/DuplaEditDialog";
import type { Dupla, Prova } from "../types";
import { formatDate, formatMs, padNumero, statusLabel } from "../utils/formatTime";

export function ProvaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [prova, setProva] = useState<Prova | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [csvErros, setCsvErros] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [nome, setNome] = useState("");
  const [data, setData] = useState("");
  const [tempoSegundos, setTempoSegundos] = useState(60);
  const [menuDuplaId, setMenuDuplaId] = useState<string | null>(null);
  const [editarAlvo, setEditarAlvo] = useState<Dupla | null>(null);
  const [excluirAlvo, setExcluirAlvo] = useState<Dupla | null>(null);
  const [resetarAlvo, setResetarAlvo] = useState<Dupla | null>(null);

  async function carregar() {
    if (!id) return;
    const detalhe = await api.obterProva(id);
    setProva(detalhe);
    setNome(detalhe.nome);
    setData(detalhe.data);
    setTempoSegundos(detalhe.tempo_maximo_ms / 1000);
  }

  useEffect(() => {
    void carregar().catch((e) => setErro(e instanceof Error ? e.message : "Erro"));
  }, [id]);

  const fecharMenu = useCallback(() => setMenuDuplaId(null), []);

  if (!prova) {
    return <p className="text-stone-400">{erro || "Carregando..."}</p>;
  }

  const podeEditar = prova.status === "CADASTRADA";
  const podeIniciar =
    (prova.status === "CADASTRADA" || prova.status === "FINALIZADA") &&
    (prova.duplas?.length ?? 0) > 0;
  const podeExecutar = (prova.duplas?.length ?? 0) > 0;

  async function salvarEdicao(event: FormEvent) {
    event.preventDefault();
    if (!id) return;
    setBusy(true);
    setErro(null);
    try {
      await api.atualizarProva(id, {
        nome,
        data,
        tempo_maximo_ms: tempoSegundos * 1000,
      });
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao salvar");
    } finally {
      setBusy(false);
    }
  }

  async function importar(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !id) return;
    setBusy(true);
    setCsvErros([]);
    setErro(null);
    try {
      await api.importarCsv(id, file);
      await carregar();
    } catch (e) {
      const err = e as Error & { erros?: string[] };
      if (err.erros?.length) setCsvErros(err.erros);
      else setErro(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function iniciar() {
    if (!id) return;
    setBusy(true);
    setErro(null);
    try {
      await api.iniciarProva(id);
      navigate("/prova");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao iniciar");
    } finally {
      setBusy(false);
    }
  }

  async function finalizar() {
    if (!id) return;
    setBusy(true);
    setErro(null);
    try {
      await api.finalizarProva(id);
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao finalizar");
    } finally {
      setBusy(false);
    }
  }

  async function executarDupla(dupla: Dupla) {
    if (!id) return;
    setBusy(true);
    setErro(null);
    try {
      await api.iniciarProva(id);
      navigate(`/prova?dupla=${dupla.id}`);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao executar dupla");
    } finally {
      setBusy(false);
    }
  }

  async function salvarDupla(dados: {
    numero: number;
    competidor_1: string;
    competidor_2: string;
    cavalo_1: string;
    cavalo_2: string;
  }) {
    if (!editarAlvo) return;
    setBusy(true);
    setErro(null);
    try {
      await api.atualizarDupla(editarAlvo.id, {
        numero: dados.numero,
        competidor_1: dados.competidor_1,
        competidor_2: dados.competidor_2,
        cavalo_1: dados.cavalo_1 || null,
        cavalo_2: dados.cavalo_2 || null,
      });
      setEditarAlvo(null);
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao editar dupla");
    } finally {
      setBusy(false);
    }
  }

  async function confirmarExclusaoDupla() {
    if (!excluirAlvo) return;
    setBusy(true);
    setErro(null);
    try {
      await api.excluirDupla(excluirAlvo.id);
      setExcluirAlvo(null);
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao excluir dupla");
    } finally {
      setBusy(false);
    }
  }

  async function confirmarResetDupla() {
    if (!resetarAlvo) return;
    setBusy(true);
    setErro(null);
    try {
      await api.resetarResultado(resetarAlvo.id);
      setResetarAlvo(null);
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao resetar resultado");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <Link to="/cadastro" className="text-sm tracking-widest text-stone-500">
        ← CADASTRO
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-4xl font-bold uppercase tracking-wide text-gold-300">
            {prova.nome}
          </h2>
          <p className="text-stone-500">
            {formatDate(prova.data)} · {statusLabel(prova.status)} · máx {formatMs(prova.tempo_maximo_ms)}
          </p>
        </div>
        {podeIniciar ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => void iniciar()}
            className="bg-emerald-600 px-6 py-3 font-display text-xl font-bold tracking-[0.18em] text-white disabled:opacity-40"
          >
            INICIAR PROVA
          </button>
        ) : prova.status === "EM_EXECUCAO" || prova.status === "EM_REVISAO" ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => void finalizar()}
            className="bg-gold-500 px-6 py-3 font-display text-xl font-bold tracking-[0.18em] text-arena-950 disabled:opacity-40"
          >
            FINALIZAR PROVA
          </button>
        ) : null}
      </div>

      {erro ? <p className="text-red-400">{erro}</p> : null}

      {podeEditar ? (
        <form
          onSubmit={salvarEdicao}
          className="grid gap-4 border border-gold-500/20 bg-arena-900 p-5 sm:grid-cols-4"
        >
          <input
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="border border-arena-700 bg-arena-950 px-3 py-2"
          />
          <input
            type="date"
            value={data}
            onChange={(e) => setData(e.target.value)}
            className="border border-arena-700 bg-arena-950 px-3 py-2"
          />
          <input
            type="number"
            min={1}
            value={tempoSegundos}
            onChange={(e) => setTempoSegundos(Number(e.target.value))}
            className="border border-arena-700 bg-arena-950 px-3 py-2"
          />
          <button className="bg-arena-700 font-display tracking-widest" disabled={busy}>
            SALVAR
          </button>
        </form>
      ) : null}

      {podeEditar ? (
        <div className="border border-gold-500/20 bg-arena-900 p-5">
          <p className="font-display tracking-[0.2em] text-gold-400">IMPORTAR CSV</p>
          <p className="mt-1 text-sm text-stone-500">
            numero,competidor_1,competidor_2,cavalo_1,cavalo_2
          </p>
          <input
            type="file"
            accept=".csv,text/csv"
            disabled={busy}
            onChange={(e) => void importar(e)}
            className="mt-3 text-sm"
          />
          {csvErros.length > 0 ? (
            <ul className="mt-4 space-y-1 text-sm text-red-400">
              {csvErros.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <div className="border border-gold-500/20 bg-arena-900">
        <div className="border-b border-gold-500/20 px-5 py-3 font-display tracking-[0.18em] text-gold-400">
          DUPLAS
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="text-xs tracking-[0.18em] text-stone-500">
              <tr>
                <th className="px-4 py-2">Nº</th>
                <th className="px-4 py-2">Competidor 1</th>
                <th className="px-4 py-2">Competidor 2</th>
                <th className="px-4 py-2">Cavalo 1</th>
                <th className="px-4 py-2">Cavalo 2</th>
                <th className="px-4 py-2">Resultado</th>
                <th className="px-4 py-2">Executar</th>
                <th className="px-4 py-2 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {(prova.duplas ?? []).map((dupla) => (
                <tr key={dupla.id} className="border-t border-arena-800">
                  <td className="px-4 py-2 font-timer">{padNumero(dupla.numero)}</td>
                  <td className="px-4 py-2">{dupla.competidor_1}</td>
                  <td className="px-4 py-2">{dupla.competidor_2}</td>
                  <td className="px-4 py-2 text-stone-400">{dupla.cavalo_1 || ""}</td>
                  <td className="px-4 py-2 text-stone-400">{dupla.cavalo_2 || ""}</td>
                  <td className="px-4 py-2">
                    {!dupla.resultado
                      ? "—"
                      : dupla.resultado.tipo === "SAT"
                        ? "SAT"
                        : `${dupla.resultado.quantidade_boies} · ${
                            dupla.resultado.tempo_final_ms == null
                              ? "—"
                              : formatMs(dupla.resultado.tempo_final_ms)
                          }`}
                  </td>
                  <td className="px-4 py-2">
                    <button
                      type="button"
                      disabled={busy || !podeExecutar}
                      onClick={() => void executarDupla(dupla)}
                      className="bg-emerald-600 px-3 py-2 font-display tracking-[0.14em] text-white disabled:opacity-40"
                    >
                      EXECUTAR
                    </button>
                  </td>
                  <td className="px-4 py-2 text-right">
                    <DuplaActionsMenu
                      aberto={menuDuplaId === dupla.id}
                      numero={dupla.numero}
                      temResultado={Boolean(dupla.resultado)}
                      pending={busy}
                      onToggle={() =>
                        setMenuDuplaId((atual) => (atual === dupla.id ? null : dupla.id))
                      }
                      onEditar={() => {
                        fecharMenu();
                        setEditarAlvo(dupla);
                      }}
                      onResetar={() => {
                        fecharMenu();
                        setResetarAlvo(dupla);
                      }}
                      onExcluir={() => {
                        fecharMenu();
                        setExcluirAlvo(dupla);
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editarAlvo ? (
        <DuplaEditDialog
          dupla={editarAlvo}
          pending={busy}
          onCancelar={() => setEditarAlvo(null)}
          onSalvar={(dados) => void salvarDupla(dados)}
        />
      ) : null}

      {excluirAlvo ? (
        <ConfirmDialog
          titulo="EXCLUIR DUPLA?"
          mensagem={`Tem certeza que deseja excluir a dupla ${padNumero(excluirAlvo.numero)} (${excluirAlvo.competidor_1} / ${excluirAlvo.competidor_2})? O resultado também será apagado.`}
          pending={busy}
          onCancelar={() => setExcluirAlvo(null)}
          onConfirmar={() => void confirmarExclusaoDupla()}
        />
      ) : null}

      {resetarAlvo ? (
        <ConfirmDialog
          titulo="RESETAR RESULTADO?"
          mensagem={`O resultado da dupla ${padNumero(resetarAlvo.numero)} será apagado. A dupla permanece na prova.`}
          confirmarLabel="RESETAR"
          pending={busy}
          onCancelar={() => setResetarAlvo(null)}
          onConfirmar={() => void confirmarResetDupla()}
        />
      ) : null}
    </div>
  );
}
