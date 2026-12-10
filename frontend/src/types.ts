export type Perfil = "ADMIN";

export type Usuario = {
  id: string;
  nome: string;
  email: string;
  perfil: Perfil;
};

export type ProvaStatus = "CADASTRADA" | "EM_EXECUCAO" | "EM_REVISAO" | "FINALIZADA";
export type ResultadoTipo = "NORMAL" | "SAT";

export type Resultado = {
  id: string;
  prova_id: string;
  dupla_id: string;
  tipo: ResultadoTipo;
  quantidade_boies: number | null;
  primeiro_boi: number | null;
  ultimo_boi: number | null;
  tempo_final_ms: number | null;
};

export type Dupla = {
  id: string;
  prova_id: string;
  numero: number;
  ordem: number;
  competidor_1: string;
  competidor_2: string;
  cavalo_1: string | null;
  cavalo_2: string | null;
  resultado?: Resultado | null;
};

export type Prova = {
  id: string;
  nome: string;
  data: string;
  tempo_maximo_ms: number;
  status: ProvaStatus;
  total_duplas: number;
  total_resultados: number;
  duplas?: Dupla[];
};

export type SalvarResultadoResponse = {
  resultado: Resultado;
  prova_status: ProvaStatus;
  proxima_dupla: Dupla | null;
  ir_para_revisao: boolean;
};

export type Configuracao = {
  iniciar_key: string;
  iniciar_code: string;
  boi_passou_key: string;
  boi_passou_code: string;
  sat_key: string;
  sat_code: string;
};

export type ApiError = {
  detail?: string;
  erros?: string[];
};
