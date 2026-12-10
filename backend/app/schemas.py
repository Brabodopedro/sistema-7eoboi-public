from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.models.prova import ProvaStatus
from app.models.resultado import ResultadoTipo


class ProvaCreate(BaseModel):
    nome: str = Field(min_length=1, max_length=200)
    data: date
    tempo_maximo_ms: int = Field(default=60_000, gt=0)


class ProvaUpdate(BaseModel):
    nome: str | None = Field(default=None, min_length=1, max_length=200)
    data: date | None = None
    tempo_maximo_ms: int | None = Field(default=None, gt=0)


class ResultadoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    prova_id: UUID
    dupla_id: UUID
    tipo: ResultadoTipo
    quantidade_boies: int | None
    primeiro_boi: int | None
    ultimo_boi: int | None
    tempo_final_ms: int | None
    created_at: datetime
    updated_at: datetime


class DuplaUpdate(BaseModel):
    numero: int | None = Field(default=None, ge=1)
    competidor_1: str | None = Field(default=None, min_length=1, max_length=200)
    competidor_2: str | None = Field(default=None, min_length=1, max_length=200)
    cavalo_1: str | None = None
    cavalo_2: str | None = None


class DuplaOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    prova_id: UUID
    numero: int
    ordem: int
    competidor_1: str
    competidor_2: str
    cavalo_1: str | None
    cavalo_2: str | None
    resultado: ResultadoOut | None = None


class ProvaOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    nome: str
    data: date
    tempo_maximo_ms: int
    status: ProvaStatus
    created_at: datetime
    updated_at: datetime
    total_duplas: int = 0
    total_resultados: int = 0


class ProvaDetalheOut(ProvaOut):
    duplas: list[DuplaOut] = []


class ResultadoUpsert(BaseModel):
    tipo: ResultadoTipo
    quantidade_boies: int | None = Field(default=None, ge=0, le=10)
    primeiro_boi: int | None = Field(default=None, ge=0, le=9)
    tempo_final_ms: int | None = Field(default=None, ge=0)
    modo: str = Field(default="EXECUCAO")


class SalvarResultadoOut(BaseModel):
    resultado: ResultadoOut
    prova_status: ProvaStatus
    proxima_dupla: DuplaOut | None = None
    ir_para_revisao: bool = False


class ConfiguracaoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    iniciar_key: str
    iniciar_code: str
    boi_passou_key: str
    boi_passou_code: str
    sat_key: str
    sat_code: str


class ConfiguracaoUpdate(BaseModel):
    iniciar_key: str = Field(min_length=1, max_length=40)
    iniciar_code: str = Field(min_length=1, max_length=40)
    boi_passou_key: str = Field(min_length=1, max_length=40)
    boi_passou_code: str = Field(min_length=1, max_length=40)
    sat_key: str = Field(min_length=1, max_length=40)
    sat_code: str = Field(min_length=1, max_length=40)


class CsvImportOut(BaseModel):
    total: int
    duplas: list[DuplaOut]


class ErrosValidacao(BaseModel):
    erros: list[str]


class LoginIn(BaseModel):
    email: str = Field(min_length=3, max_length=200)
    senha: str = Field(min_length=1, max_length=200)


class UsuarioOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    nome: str
    email: str
    perfil: str
