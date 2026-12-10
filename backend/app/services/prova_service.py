from uuid import UUID

from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session, selectinload

from app.errors import DomainError
from app.models.dupla import Dupla
from app.models.prova import Prova, ProvaStatus
from app.models.resultado import Resultado
from app.services.csv_import import parse_csv_duplas

STATUS_ATIVOS = (ProvaStatus.EM_EXECUCAO, ProvaStatus.EM_REVISAO)


def _with_totais(db: Session, prova: Prova) -> Prova:
    prova.total_duplas = db.scalar(
        select(func.count()).select_from(Dupla).where(Dupla.prova_id == prova.id)
    ) or 0
    prova.total_resultados = db.scalar(
        select(func.count()).select_from(Resultado).where(Resultado.prova_id == prova.id)
    ) or 0
    return prova


def listar_provas(db: Session) -> list[Prova]:
    provas = db.scalars(select(Prova).order_by(Prova.data.desc(), Prova.created_at.desc())).all()
    return [_with_totais(db, p) for p in provas]


def obter_prova(db: Session, prova_id: UUID) -> Prova:
    prova = db.get(Prova, prova_id)
    if not prova:
        raise DomainError("Prova não encontrada", 404)
    return _with_totais(db, prova)


def obter_prova_detalhe(db: Session, prova_id: UUID) -> Prova:
    prova = db.scalar(
        select(Prova)
        .options(selectinload(Prova.duplas).selectinload(Dupla.resultado))
        .where(Prova.id == prova_id)
    )
    if not prova:
        raise DomainError("Prova não encontrada", 404)
    _with_totais(db, prova)
    return prova


def obter_prova_ativa(db: Session) -> Prova | None:
    prova = db.scalar(
        select(Prova)
        .options(selectinload(Prova.duplas).selectinload(Dupla.resultado))
        .where(Prova.status.in_(STATUS_ATIVOS))
    )
    if prova:
        _with_totais(db, prova)
    return prova


def criar_prova(db: Session, *, nome: str, data, tempo_maximo_ms: int) -> Prova:
    prova = Prova(nome=nome.strip(), data=data, tempo_maximo_ms=tempo_maximo_ms)
    db.add(prova)
    db.commit()
    db.refresh(prova)
    return _with_totais(db, prova)


def atualizar_prova(db: Session, prova_id: UUID, dados: dict) -> Prova:
    prova = obter_prova(db, prova_id)
    if prova.status != ProvaStatus.CADASTRADA:
        raise DomainError("Somente provas cadastradas podem ser editadas")
    for campo, valor in dados.items():
        if valor is not None:
            setattr(prova, campo, valor.strip() if isinstance(valor, str) else valor)
    db.commit()
    db.refresh(prova)
    return _with_totais(db, prova)


def importar_csv(db: Session, prova_id: UUID, conteudo: str) -> Prova:
    prova = obter_prova(db, prova_id)
    if prova.status != ProvaStatus.CADASTRADA:
        raise DomainError("Somente provas cadastradas podem importar CSV")

    linhas = parse_csv_duplas(conteudo)
    prova.duplas.clear()
    db.flush()
    for linha in linhas:
        prova.duplas.append(Dupla(**linha))
    db.commit()
    return obter_prova_detalhe(db, prova.id)


def _lock_provas_ativas(db: Session) -> Prova | None:
    return db.scalar(
        select(Prova).where(Prova.status.in_(STATUS_ATIVOS)).with_for_update()
    )


def iniciar_prova(db: Session, prova_id: UUID) -> Prova:
    prova = db.scalar(select(Prova).where(Prova.id == prova_id).with_for_update())
    if not prova:
        raise DomainError("Prova não encontrada", 404)

    if prova.status in STATUS_ATIVOS:
        return obter_prova_detalhe(db, prova.id)

    total = db.scalar(
        select(func.count()).select_from(Dupla).where(Dupla.prova_id == prova.id)
    ) or 0
    if total == 0:
        raise DomainError("Importe as duplas antes de iniciar a prova")

    ativa = _lock_provas_ativas(db)
    if ativa and ativa.id != prova.id:
        raise DomainError(
            "Já existe uma prova ativa. Finalize-a antes de iniciar outra.",
            409,
        )

    prova.status = ProvaStatus.EM_EXECUCAO
    db.commit()
    return obter_prova_detalhe(db, prova.id)


def finalizar_prova(db: Session, prova_id: UUID) -> Prova:
    prova = db.scalar(select(Prova).where(Prova.id == prova_id).with_for_update())
    if not prova:
        raise DomainError("Prova não encontrada", 404)
    if prova.status not in STATUS_ATIVOS:
        raise DomainError("Somente provas em execução ou em revisão podem ser finalizadas")
    prova.status = ProvaStatus.FINALIZADA
    db.commit()
    return obter_prova_detalhe(db, prova.id)


def excluir_prova(db: Session, prova_id: UUID) -> None:
    prova = db.scalar(select(Prova).where(Prova.id == prova_id).with_for_update())
    if not prova:
        raise DomainError("Prova não encontrada", 404)
    db.execute(delete(Resultado).where(Resultado.prova_id == prova_id))
    db.execute(delete(Dupla).where(Dupla.prova_id == prova_id))
    db.delete(prova)
    db.commit()


def marcar_em_revisao(db: Session, prova: Prova) -> None:
    prova.status = ProvaStatus.EM_REVISAO
