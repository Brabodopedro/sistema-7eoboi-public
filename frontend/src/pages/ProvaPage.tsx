import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api";
import { OperationalScreen } from "../components/OperationalScreen";
import { ResultsTable } from "../components/ResultsTable";
import { ReviewPanel } from "../components/ReviewPanel";
import type { Configuracao, Dupla, Prova } from "../types";
import { decidirAposSalvar } from "../utils/navigation";

type View = "operacional" | "tabela" | "revisao-dupla";

export function ProvaPage() {
  const [searchParams] = useSearchParams();
  const duplaParam = searchParams.get("dupla");
  const [prova, setProva] = useState<Prova | null>(null);
  const [config, setConfig] = useState<Configuracao | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [view, setView] = useState<View>("operacional");
  const [duplaId, setDuplaId] = useState<string | null>(null);
  const [modo, setModo] = useState<"EXECUCAO" | "REVISAO">("EXECUCAO");

  const duplas = prova?.duplas ?? [];
  const duplaAtual = useMemo(
    () => duplas.find((d) => d.id === duplaId) ?? null,
    [duplas, duplaId],
  );
  const indice = duplaAtual ? duplas.findIndex((d) => d.id === duplaAtual.id) : -1;

  const aplicarProva = useCallback((detalhe: Prova | null, preferId?: string | null) => {
    setProva(detalhe);
    if (!detalhe) {
      setDuplaId(null);
      return;
    }
    const duplasProva = detalhe.duplas ?? [];
    const preferida =
      preferId && duplasProva.some((d) => d.id === preferId) ? preferId : null;
    if (preferida) {
      setDuplaId(preferida);
      setView("operacional");
      setModo(detalhe.status === "EM_REVISAO" ? "REVISAO" : "EXECUCAO");
      return;
    }
    if (detalhe.status === "EM_REVISAO") {
      setModo("REVISAO");
      return;
    }
    setModo("EXECUCAO");
    setView("operacional");
    const pendente = duplasProva.find((d) => !d.resultado);
    setDuplaId(pendente?.id ?? duplasProva[0]?.id ?? null);
  }, []);

  async function carregar(preferId?: string | null) {
    setLoading(true);
    try {
      const [ativa, cfg] = await Promise.all([api.provaAtiva(), api.obterConfig()]);
      setConfig(cfg);
      aplicarProva(ativa, preferId);
      if (ativa?.status === "EM_REVISAO" && !preferId) setView("tabela");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao carregar prova");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void carregar(duplaParam);
  }, [duplaParam]);

  async function recarregarMantendo(id: string | null, nextView?: View) {
    const ativa = await api.provaAtiva();
    aplicarProva(ativa, id);
    if (nextView) setView(nextView);
    else if (ativa?.status === "EM_REVISAO") setView("tabela");
  }

  async function salvarSat() {
    if (!duplaAtual) return;
    setPending(true);
    setErro(null);
    try {
      const resp = await api.salvarResultado(duplaAtual.id, { tipo: "SAT", modo });
      const destino = decidirAposSalvar({
        modo,
        irParaRevisao: resp.ir_para_revisao,
        proximaDuplaId: resp.proxima_dupla?.id ?? null,
      });
      if (destino.tipo === "tabela") {
        await recarregarMantendo(null, "tabela");
      } else {
        await recarregarMantendo(destino.id, "operacional");
      }
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao salvar SAT");
    } finally {
      setPending(false);
    }
  }

  async function salvarNormal(primeiroBoi: number, tempoFinalMs: number, quantidade: number) {
    if (!duplaAtual) return;
    setPending(true);
    setErro(null);
    try {
      const resp = await api.salvarResultado(duplaAtual.id, {
        tipo: "NORMAL",
        quantidade_boies: quantidade,
        primeiro_boi: primeiroBoi,
        tempo_final_ms: quantidade > 0 ? tempoFinalMs : null,
        modo,
      });
      const destino = decidirAposSalvar({
        modo,
        irParaRevisao: resp.ir_para_revisao,
        proximaDuplaId: resp.proxima_dupla?.id ?? null,
      });
      if (destino.tipo === "tabela") {
        await recarregarMantendo(null, "tabela");
      } else {
        await recarregarMantendo(destino.id, "operacional");
      }
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao salvar resultado");
    } finally {
      setPending(false);
    }
  }

  async function finalizarProva() {
    if (!prova) return;
    setPending(true);
    try {
      await api.finalizarProva(prova.id);
      setProva(null);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao finalizar prova");
    } finally {
      setPending(false);
    }
  }

  if (loading) return <p className="text-stone-400">Carregando...</p>;

  if (!prova || !config) {
    return (
      <div className="border border-gold-500/20 bg-arena-900 px-8 py-16 text-center">
        <p className="font-display text-3xl tracking-[0.12em] text-gold-300">
          Nenhuma prova está em execução no momento.
        </p>
        <Link
          to="/cadastro"
          className="mt-8 inline-block bg-gold-500 px-8 py-3 font-display text-xl font-bold tracking-[0.2em] text-arena-950"
        >
          IR PARA CADASTRO
        </Link>
      </div>
    );
  }

  if (view === "tabela" || (prova.status === "EM_REVISAO" && view !== "operacional" && view !== "revisao-dupla")) {
    return (
      <div className="space-y-4">
        {erro ? <p className="text-red-400">{erro}</p> : null}
        <ResultsTable
          prova={prova}
          duplas={duplas}
          pending={pending}
          onSelecionar={(d: Dupla) => {
            setDuplaId(d.id);
            setView("revisao-dupla");
          }}
          onFinalizarProva={() => void finalizarProva()}
        />
      </div>
    );
  }

  if (view === "revisao-dupla" && duplaAtual) {
    return (
      <div className="space-y-4">
        {erro ? <p className="text-red-400">{erro}</p> : null}
        <ReviewPanel
          dupla={duplaAtual}
          pending={pending}
          onVoltar={() => setView("tabela")}
          onRefazer={() => {
            setModo("REVISAO");
            setView("operacional");
          }}
          onSat={() => void salvarSat()}
        />
      </div>
    );
  }

  if (!duplaAtual) {
    return <p className="text-stone-400">Prova sem duplas.</p>;
  }

  return (
    <div className="space-y-4">
      {erro ? <p className="text-red-400">{erro}</p> : null}
      <OperationalScreen
        prova={prova}
        dupla={duplaAtual}
        posicao={indice + 1}
        total={duplas.length}
        config={config}
        modo={modo}
        pending={pending}
        onAnterior={() => {
          if (indice > 0) setDuplaId(duplas[indice - 1].id);
        }}
        onProxima={() => {
          if (indice < duplas.length - 1) setDuplaId(duplas[indice + 1].id);
        }}
        onSat={salvarSat}
        onFinalizar={salvarNormal}
      />
    </div>
  );
}
