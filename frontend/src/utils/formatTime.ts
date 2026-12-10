export function formatMs(ms: number): string {
  const total = Math.max(0, Math.floor(ms));
  const seconds = Math.floor(total / 1000);
  const millis = total % 1000;
  return `${String(seconds).padStart(2, "0")}.${String(millis).padStart(3, "0")}`;
}

export function padNumero(n: number): string {
  return String(n).padStart(2, "0");
}

export function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  if (!year || !month || !day) return iso;
  return `${day}/${month}/${year}`;
}

export function statusLabel(status: string): string {
  switch (status) {
    case "CADASTRADA":
      return "Cadastrada";
    case "EM_EXECUCAO":
      return "Em execução";
    case "EM_REVISAO":
      return "Em revisão";
    case "FINALIZADA":
      return "Finalizada";
    default:
      return status;
  }
}

export type ResultadoExibicao =
  | { tipo: "vazio" }
  | { tipo: "SAT" }
  | { tipo: "NORMAL"; bois: string; tempo: string };

export function formatarResultadoAtual(resultado?: {
  tipo: string;
  quantidade_boies: number | null;
  tempo_final_ms: number | null;
} | null): ResultadoExibicao {
  if (!resultado) return { tipo: "vazio" };
  if (resultado.tipo === "SAT") return { tipo: "SAT" };
  return {
    tipo: "NORMAL",
    bois: String(resultado.quantidade_boies ?? 0),
    tempo: resultado.tempo_final_ms == null ? "—" : formatMs(resultado.tempo_final_ms),
  };
}
