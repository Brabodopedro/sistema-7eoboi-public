from uuid import UUID

from sqlalchemy import delete, select
from sqlalchemy.orm import Session, selectinload

from app.errors import DomainError
from app.models.dupla import Dupla
from app.models.prova import Prova, ProvaStatus
from app.models.resultado import Resultado


def _obter_dupla(db: Session, dupla_id: UUID) -> Dupla:
    dupla = db.scalar(
        select(Dupla)
        .options(selectinload(Dupla.resultado), selectinload(Dupla.prova))
        .where(Dupla.id == dupla_id)
        .with_for_update()
    )
    if not dupla:
        raise DomainError("Dupla não encontrada", 404)
    return dupla


def _reordenar_por_numero(db: Session, prova_id: UUID) -> None:
    duplas = list(
        db.scalars(
            select(Dupla)
            .where(Dupla.prova_id == prova_id)
            .order_by(Dupla.numero.asc(), Dupla.created_at.asc())
        )
    )
    for offset, dupla in enumerate(duplas, start=1):
        dupla.ordem = 10_000 + offset
    db.flush()
    for ordem, dupla in enumerate(duplas, start=1):
        dupla.ordem = ordem


def atualizar_dupla(db: Session, dupla_id: UUID, dados: dict) -> Dupla:
    dupla = _obter_dupla(db, dupla_id)
    numero = dados.get("numero")
    if numero is not None and numero != dupla.numero:
        if numero < 1:
            raise DomainError("Número da dupla deve ser maior que zero")
        existente = db.scalar(
            select(Dupla).where(
                Dupla.prova_id == dupla.prova_id,
                Dupla.numero == numero,
                Dupla.id != dupla.id,
            )
        )
        if existente:
            raise DomainError("Já existe uma dupla com esse número nesta prova", 409)
        dupla.numero = numero

    for campo in ("competidor_1", "competidor_2"):
        if campo in dados and dados[campo] is not None:
            valor = dados[campo].strip()
            if not valor:
                raise DomainError(f"{campo} não pode ser vazio")
            setattr(dupla, campo, valor)

    for campo in ("cavalo_1", "cavalo_2"):
        if campo in dados:
            valor = dados[campo]
            if valor is None:
                setattr(dupla, campo, None)
            else:
                limpo = valor.strip()
                setattr(dupla, campo, limpo or None)

    if numero is not None:
        _reordenar_por_numero(db, dupla.prova_id)

    db.commit()
    db.refresh(dupla)
    return dupla


def excluir_dupla(db: Session, dupla_id: UUID) -> None:
    dupla = _obter_dupla(db, dupla_id)
    prova_id = dupla.prova_id
    db.execute(delete(Resultado).where(Resultado.dupla_id == dupla_id))
    db.expire(dupla, ["resultado"])
    db.delete(dupla)
    db.flush()
    _reordenar_por_numero(db, prova_id)
    db.commit()


def resetar_resultado(db: Session, dupla_id: UUID) -> Dupla:
    dupla = _obter_dupla(db, dupla_id)
    if not dupla.resultado:
        raise DomainError("Esta dupla não possui resultado para resetar")

    prova = db.scalar(select(Prova).where(Prova.id == dupla.prova_id).with_for_update())
    if not prova:
        raise DomainError("Prova não encontrada", 404)

    db.execute(delete(Resultado).where(Resultado.dupla_id == dupla_id))
    if prova.status == ProvaStatus.EM_REVISAO:
        prova.status = ProvaStatus.EM_EXECUCAO
    db.commit()
    db.expire(dupla, ["resultado"])
    return _obter_dupla(db, dupla_id)
