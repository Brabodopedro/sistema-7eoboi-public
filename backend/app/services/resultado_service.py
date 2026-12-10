from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.errors import DomainError
from app.models.dupla import Dupla
from app.models.prova import Prova, ProvaStatus
from app.models.resultado import Resultado, ResultadoTipo
from app.services.cattle import MAX_BOIS, calcular_ultimo_boi, montar_resultado_sat


def _dupla_com_lock(db: Session, dupla_id: UUID) -> Dupla:
    dupla = db.scalar(
        select(Dupla)
        .options(selectinload(Dupla.resultado), selectinload(Dupla.prova))
        .where(Dupla.id == dupla_id)
        .with_for_update()
    )
    if not dupla:
        raise DomainError("Dupla não encontrada", 404)
    return dupla


def _proxima_dupla(db: Session, prova_id: UUID, ordem_atual: int) -> Dupla | None:
    return db.scalar(
        select(Dupla)
        .options(selectinload(Dupla.resultado))
        .where(Dupla.prova_id == prova_id, Dupla.ordem > ordem_atual)
        .order_by(Dupla.ordem.asc())
        .limit(1)
    )


def _aplicar_sat(resultado: Resultado) -> None:
    dados = montar_resultado_sat()
    resultado.tipo = ResultadoTipo.SAT
    resultado.quantidade_boies = dados["quantidade_boies"]
    resultado.primeiro_boi = dados["primeiro_boi"]
    resultado.ultimo_boi = dados["ultimo_boi"]
    resultado.tempo_final_ms = dados["tempo_final_ms"]


def _aplicar_normal(
    resultado: Resultado,
    *,
    quantidade_boies: int,
    primeiro_boi: int,
    tempo_final_ms: int | None,
) -> None:
    if primeiro_boi < 0 or primeiro_boi > 9:
        raise DomainError("primeiro_boi deve estar entre 0 e 9")
    if quantidade_boies < 0:
        raise DomainError("quantidade_boies não pode ser negativa")
    if quantidade_boies > MAX_BOIS:
        raise DomainError("Quantidade máxima de bois é 10")

    ultimo = calcular_ultimo_boi(primeiro_boi, quantidade_boies)
    tempo = None if quantidade_boies == 0 else tempo_final_ms
    if quantidade_boies > 0 and tempo is None:
        raise DomainError("tempo_final_ms é obrigatório quando há bois registrados")

    resultado.tipo = ResultadoTipo.NORMAL
    resultado.quantidade_boies = quantidade_boies
    resultado.primeiro_boi = primeiro_boi
    resultado.ultimo_boi = ultimo
    resultado.tempo_final_ms = tempo


def salvar_resultado(
    db: Session,
    dupla_id: UUID,
    *,
    tipo: ResultadoTipo,
    quantidade_boies: int | None = None,
    primeiro_boi: int | None = None,
    tempo_final_ms: int | None = None,
    modo: str = "EXECUCAO",
) -> dict:
    dupla = _dupla_com_lock(db, dupla_id)
    prova = db.scalar(select(Prova).where(Prova.id == dupla.prova_id).with_for_update())
    if not prova:
        raise DomainError("Prova não encontrada", 404)

    if prova.status == ProvaStatus.FINALIZADA:
        raise DomainError("Prova finalizada não pode ser alterada")
    if prova.status == ProvaStatus.CADASTRADA:
        raise DomainError("Inicie a prova antes de registrar resultados")

    modo_norm = (modo or "EXECUCAO").upper()
    if modo_norm == "REVISAO" and prova.status != ProvaStatus.EM_REVISAO:
        raise DomainError("A prova não está em revisão")

    resultado = dupla.resultado
    if resultado is None:
        resultado = Resultado(prova_id=prova.id, dupla_id=dupla.id, tipo=tipo)
        db.add(resultado)

    if tipo == ResultadoTipo.SAT:
        _aplicar_sat(resultado)
    else:
        if quantidade_boies is None or primeiro_boi is None:
            raise DomainError("quantidade_boies e primeiro_boi são obrigatórios")
        _aplicar_normal(
            resultado,
            quantidade_boies=quantidade_boies,
            primeiro_boi=primeiro_boi,
            tempo_final_ms=tempo_final_ms,
        )

    ir_para_revisao = False
    proxima = None

    if modo_norm != "REVISAO" and prova.status == ProvaStatus.EM_EXECUCAO:
        proxima = _proxima_dupla(db, prova.id, dupla.ordem)
        if proxima is None:
            prova.status = ProvaStatus.EM_REVISAO
            ir_para_revisao = True

    db.commit()
    db.refresh(resultado)
    if proxima:
        db.refresh(proxima)

    return {
        "resultado": resultado,
        "prova_status": prova.status,
        "proxima_dupla": proxima,
        "ir_para_revisao": ir_para_revisao,
    }
