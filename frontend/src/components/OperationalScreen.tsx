import { useCallback, useEffect, useRef, useState } from "react";
import type { Configuracao, Dupla, Prova } from "../types";
import { useActionLock } from "../hooks/useActionLock";
import { useShortcuts } from "../hooks/useShortcuts";
import { useStopwatch } from "../hooks/useStopwatch";
import { formatMs, formatarResultadoAtual, padNumero } from "../utils/formatTime";
import { MAX_BOIS, atingiuLimiteBois } from "../utils/cattle";
import { PrimeiroBoiPrompt } from "./PrimeiroBoiPrompt";

type Props = {
  prova: Prova;
  dupla: Dupla;
  posicao: number;
  total: number;
  config: Configuracao;
  modo: "EXECUCAO" | "REVISAO";
  pending: boolean;
  onAnterior: () => void;
  onProxima: () => void;
  onSat: () => Promise<void>;
  onFinalizar: (primeiroBoi: number, tempoFinalMs: number, quantidade: number) => Promise<void>;
};

export function OperationalScreen({
  prova,
  dupla,
  posicao,
  total,
  config,
  modo,
  pending,
  onAnterior,
  onProxima,
  onSat,
  onFinalizar,
}: Props) {
  const { elapsedMs, running, atLimit, start, pause, reset, stop } = useStopwatch(
    prova.tempo_maximo_ms,
    () => setAskingPrimeiro(true),
  );
  const [bois, setBois] = useState<number[]>([]);
  const [askingPrimeiro, setAskingPrimeiro] = useState(false);
  const boisRef = useRef<number[]>([]);
  const elapsedRef = useRef(0);
  const boiLock = useActionLock(120);
  const actionLock = useActionLock();

  useEffect(() => {
    boisRef.current = bois;
  }, [bois]);
  useEffect(() => {
    elapsedRef.current = elapsedMs;
  }, [elapsedMs]);

  useEffect(() => {
    reset();
    setBois([]);
    setAskingPrimeiro(false);
  }, [dupla.id, reset]);

  const registrarBoi = useCallback(() => {
    if (askingPrimeiro || pending || !running) return;
    if (atingiuLimiteBois(boisRef.current.length)) return;
    void boiLock.run(() => {
      if (atingiuLimiteBois(boisRef.current.length)) return;
      const tempo = Math.min(elapsedRef.current, prova.tempo_maximo_ms);
      const next = [...boisRef.current, tempo];
      boisRef.current = next;
      setBois(next);
      if (atingiuLimiteBois(next.length)) {
        stop();
        setAskingPrimeiro(true);
      }
    });
  }, [askingPrimeiro, pending, running, boiLock, prova.tempo_maximo_ms, stop]);

  const desfazerBoi = useCallback(() => {
    if (askingPrimeiro || pending) return;
    setBois((prev) => {
      const next = prev.slice(0, -1);
      boisRef.current = next;
      return next;
    });
  }, [askingPrimeiro, pending]);

  const pedirFinalizar = useCallback(() => {
    if (pending || askingPrimeiro) return;
    stop();
    setAskingPrimeiro(true);
  }, [pending, askingPrimeiro, stop]);

  const confirmarPrimeiro = useCallback(
    (primeiro: number) => {
      const lista = boisRef.current;
      const tempoOficial = lista.length > 0 ? lista[lista.length - 1] : null;
      setAskingPrimeiro(false);
      void actionLock.run(() =>
        onFinalizar(primeiro, tempoOficial ?? 0, lista.length),
      );
    },
    [actionLock, onFinalizar],
  );

  const satImediato = useCallback(() => {
    if (askingPrimeiro || pending) return;
    stop();
    void actionLock.run(onSat);
  }, [askingPrimeiro, pending, stop, actionLock, onSat]);

  const iniciarSePossivel = useCallback(() => {
    if (askingPrimeiro || pending || running) return;
    if (atingiuLimiteBois(boisRef.current.length)) return;
    start();
  }, [askingPrimeiro, pending, running, start]);

  useShortcuts({
    enabled: !askingPrimeiro && !pending && modo !== undefined,
    iniciarCode: config.iniciar_code,
    boiPassouCode: config.boi_passou_code,
    satCode: config.sat_code,
    onIniciar: iniciarSePossivel,
    onBoiPassou: registrarBoi,
    onSat: satImediato,
  });

  const ultimo = bois.length > 0 ? bois[bois.length - 1] : null;
  const noLimiteBois = atingiuLimiteBois(bois.length);
  const resultadoAtual = formatarResultadoAtual(dupla.resultado);

  return (
    <section className="border border-gold-500/20 bg-arena-900">
      <div className="flex items-end justify-between border-b border-gold-500/20 px-6 py-4">
        <h2 className="font-display text-3xl font-bold tracking-[0.12em] text-gold-300 uppercase">
          {prova.nome}
        </h2>
        <p className="font-timer text-2xl text-stone-300">
          {posicao} / {total}
        </p>
      </div>

      <div className="grid gap-2 px-6 py-8 text-center sm:grid-cols-2">
        <p className="sm:col-span-2 font-display text-2xl tracking-[0.3em] text-gold-500">
          DUPLA #{padNumero(dupla.numero)}
        </p>
        <div>
          <p className="font-display text-4xl font-bold uppercase">{dupla.competidor_1}</p>
          {dupla.cavalo_1 ? (
            <p className="mt-1 text-stone-400">{dupla.cavalo_1}</p>
          ) : null}
        </div>
        <div>
          <p className="font-display text-4xl font-bold uppercase">{dupla.competidor_2}</p>
          {dupla.cavalo_2 ? (
            <p className="mt-1 text-stone-400">{dupla.cavalo_2}</p>
          ) : null}
        </div>
        {resultadoAtual.tipo !== "vazio" ? (
          <div className="sm:col-span-2 mt-4 border border-gold-500/30 bg-arena-950 px-4 py-3">
            <p className="text-xs tracking-[0.3em] text-stone-500">RESULTADO ATUAL</p>
            {resultadoAtual.tipo === "SAT" ? (
              <p className="mt-1 font-display text-4xl text-red-400">SAT</p>
            ) : (
              <p className="mt-1 font-display text-3xl tracking-[0.08em] text-gold-300">
                {resultadoAtual.bois} BOIS
                <span className="ml-4 font-timer text-3xl">{resultadoAtual.tempo}</span>
              </p>
            )}
          </div>
        ) : null}
      </div>

      <div className="border-y border-gold-500/20 py-8 text-center">
        <p className="font-timer text-7xl font-bold tabular-nums text-gold-300 sm:text-8xl">
          {formatMs(elapsedMs)}
        </p>
        <p className="mt-2 font-display tracking-[0.3em] text-stone-500">
          MAX {formatMs(prova.tempo_maximo_ms)}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 p-6 sm:grid-cols-4">
        <button
          type="button"
          disabled={running || atLimit || noLimiteBois || pending}
          onClick={start}
          className="h-16 bg-stone-200 font-display text-xl font-bold tracking-widest text-arena-950 disabled:opacity-40"
        >
          INICIAR
          <span className="mt-0.5 block font-sans text-xs font-medium tracking-[0.3em] text-arena-700">
            {config.iniciar_key}
          </span>
        </button>
        <button
          type="button"
          disabled={!running || pending}
          onClick={pause}
          className="h-16 bg-arena-700 font-display text-2xl font-bold tracking-widest disabled:opacity-40"
        >
          PAUSAR
        </button>
        <button
          type="button"
          disabled={!running || pending || noLimiteBois}
          onClick={registrarBoi}
          className="col-span-2 h-24 bg-emerald-600 font-display text-3xl font-extrabold tracking-[0.18em] text-white disabled:opacity-40"
        >
          BOI PASSOU
          <span className="mt-1 block font-sans text-sm font-medium tracking-[0.3em] text-emerald-100">
            {config.boi_passou_key}
          </span>
        </button>
        <button
          type="button"
          disabled={bois.length === 0 || pending}
          onClick={desfazerBoi}
          className="h-14 bg-arena-700 font-display text-lg tracking-widest disabled:opacity-40"
        >
          DESFAZER BOI
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={pedirFinalizar}
          className="h-14 bg-gold-500 font-display text-lg font-bold tracking-widest text-arena-950 disabled:opacity-40"
        >
          FINALIZAR
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={satImediato}
          className="col-span-2 h-16 bg-red-600 font-display text-2xl font-extrabold tracking-[0.2em] text-white disabled:opacity-40"
        >
          SAT
          <span className="mt-1 block font-sans text-sm font-medium tracking-[0.3em] text-red-100">
            {config.sat_key}
          </span>
        </button>
      </div>

      <div className="border-t border-gold-500/20 px-6 py-5 text-center">
        <p className="font-display text-xl tracking-[0.25em] text-stone-400">
          BOIS PASSADOS: <span className="text-gold-300">{bois.length}</span>
        </p>
        <p className="mt-1 font-display tracking-[0.3em] text-stone-500">MAX {MAX_BOIS}</p>
        <p className="mt-3 text-xs tracking-[0.3em] text-stone-500">ÚLTIMO BOI REGISTRADO</p>
        <p className="font-timer text-3xl text-stone-100">
          {ultimo == null ? "—" : formatMs(ultimo)}
        </p>
      </div>

      {modo === "EXECUCAO" ? (
        <div className="flex justify-between border-t border-gold-500/20 px-6 py-4">
          <button
            type="button"
            onClick={onAnterior}
            disabled={posicao <= 1 || pending}
            className="font-display text-lg tracking-[0.2em] text-stone-400 hover:text-gold-300 disabled:opacity-30"
          >
            ← ANTERIOR
          </button>
          <button
            type="button"
            onClick={onProxima}
            disabled={posicao >= total || pending}
            className="font-display text-lg tracking-[0.2em] text-stone-400 hover:text-gold-300 disabled:opacity-30"
          >
            PRÓXIMA →
          </button>
        </div>
      ) : null}

      <PrimeiroBoiPrompt
        open={askingPrimeiro}
        onEscolher={confirmarPrimeiro}
        onCancelar={() => setAskingPrimeiro(false)}
      />
    </section>
  );
}
