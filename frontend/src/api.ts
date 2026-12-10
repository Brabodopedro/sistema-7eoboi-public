import type {
  Configuracao,
  Dupla,
  Prova,
  ResultadoTipo,
  SalvarResultadoResponse,
  Usuario,
} from "./types";

const API = import.meta.env.VITE_API_URL || "/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });
  if (response.status === 204) {
    return null as T;
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && path !== "/auth/login" && path !== "/auth/me") {
      window.dispatchEvent(new Event("auth:unauthorized"));
    }
    const error = new Error(data.detail || "Erro na requisição") as Error & {
      erros?: string[];
      status?: number;
    };
    error.erros = data.erros;
    error.status = response.status;
    throw error;
  }
  return data as T;
}

export const api = {
  login: (email: string, senha: string) =>
    request<Usuario>("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, senha }),
    }),
  logout: () => request<null>("/auth/logout", { method: "POST" }),
  me: () => request<Usuario>("/auth/me"),
  listarProvas: () => request<Prova[]>("/provas"),
  provaAtiva: () => request<Prova | null>("/provas/ativa"),
  obterProva: (id: string) => request<Prova>(`/provas/${id}`),
  criarProva: (payload: { nome: string; data: string; tempo_maximo_ms: number }) =>
    request<Prova>("/provas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  atualizarProva: (
    id: string,
    payload: Partial<{ nome: string; data: string; tempo_maximo_ms: number }>,
  ) =>
    request<Prova>(`/provas/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  importarCsv: async (id: string, arquivo: File) => {
    const form = new FormData();
    form.append("arquivo", arquivo);
    return request<{ total: number; duplas: Dupla[] }>(`/provas/${id}/importar-csv`, {
      method: "POST",
      body: form,
    });
  },
  iniciarProva: (id: string) =>
    request<Prova>(`/provas/${id}/iniciar`, { method: "POST" }),
  finalizarProva: (id: string) =>
    request<Prova>(`/provas/${id}/finalizar`, { method: "POST" }),
  excluirProva: (id: string) =>
    request<null>(`/provas/${id}`, { method: "DELETE" }),
  salvarResultado: (
    duplaId: string,
    payload: {
      tipo: ResultadoTipo;
      quantidade_boies?: number | null;
      primeiro_boi?: number | null;
      tempo_final_ms?: number | null;
      modo: "EXECUCAO" | "REVISAO";
    },
  ) =>
    request<SalvarResultadoResponse>(`/duplas/${duplaId}/resultado`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  atualizarDupla: (
    duplaId: string,
    payload: Partial<{
      numero: number;
      competidor_1: string;
      competidor_2: string;
      cavalo_1: string | null;
      cavalo_2: string | null;
    }>,
  ) =>
    request<Dupla>(`/duplas/${duplaId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  excluirDupla: (duplaId: string) =>
    request<null>(`/duplas/${duplaId}`, { method: "DELETE" }),
  resetarResultado: (duplaId: string) =>
    request<Dupla>(`/duplas/${duplaId}/resultado`, { method: "DELETE" }),
  obterConfig: () => request<Configuracao>("/configuracoes"),
  salvarConfig: (payload: Configuracao) =>
    request<Configuracao>("/configuracoes", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
};
