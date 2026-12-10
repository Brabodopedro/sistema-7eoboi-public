from uuid import UUID

from fastapi import APIRouter, Depends, File, Response, UploadFile
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import (
    CsvImportOut,
    DuplaOut,
    ProvaCreate,
    ProvaDetalheOut,
    ProvaOut,
    ProvaUpdate,
)
from app.services import prova_service

router = APIRouter(prefix="/provas", tags=["provas"])


@router.get("", response_model=list[ProvaOut])
def listar(db: Session = Depends(get_db)) -> list[ProvaOut]:
    return [ProvaOut.model_validate(p) for p in prova_service.listar_provas(db)]


@router.get("/ativa", response_model=ProvaDetalheOut | None)
def ativa(db: Session = Depends(get_db)) -> ProvaDetalheOut | None:
    prova = prova_service.obter_prova_ativa(db)
    if not prova:
        return None
    return ProvaDetalheOut.model_validate(prova)


@router.post("", response_model=ProvaOut, status_code=201)
def criar(payload: ProvaCreate, db: Session = Depends(get_db)) -> ProvaOut:
    prova = prova_service.criar_prova(
        db,
        nome=payload.nome,
        data=payload.data,
        tempo_maximo_ms=payload.tempo_maximo_ms,
    )
    return ProvaOut.model_validate(prova)


@router.get("/{prova_id}", response_model=ProvaDetalheOut)
def detalhe(prova_id: UUID, db: Session = Depends(get_db)) -> ProvaDetalheOut:
    return ProvaDetalheOut.model_validate(prova_service.obter_prova_detalhe(db, prova_id))


@router.patch("/{prova_id}", response_model=ProvaOut)
def atualizar(
    prova_id: UUID, payload: ProvaUpdate, db: Session = Depends(get_db)
) -> ProvaOut:
    prova = prova_service.atualizar_prova(
        db, prova_id, payload.model_dump(exclude_unset=True)
    )
    return ProvaOut.model_validate(prova)


@router.post("/{prova_id}/importar-csv", response_model=CsvImportOut)
async def importar_csv(
    prova_id: UUID,
    arquivo: UploadFile = File(...),
    db: Session = Depends(get_db),
) -> CsvImportOut:
    conteudo = (await arquivo.read()).decode("utf-8-sig")
    prova = prova_service.importar_csv(db, prova_id, conteudo)
    return CsvImportOut(
        total=len(prova.duplas),
        duplas=[DuplaOut.model_validate(d) for d in prova.duplas],
    )


@router.post("/{prova_id}/iniciar", response_model=ProvaDetalheOut)
def iniciar(prova_id: UUID, db: Session = Depends(get_db)) -> ProvaDetalheOut:
    return ProvaDetalheOut.model_validate(prova_service.iniciar_prova(db, prova_id))


@router.post("/{prova_id}/finalizar", response_model=ProvaDetalheOut)
def finalizar(prova_id: UUID, db: Session = Depends(get_db)) -> ProvaDetalheOut:
    return ProvaDetalheOut.model_validate(prova_service.finalizar_prova(db, prova_id))


@router.delete("/{prova_id}", status_code=204)
def excluir(prova_id: UUID, db: Session = Depends(get_db)) -> Response:
    prova_service.excluir_prova(db, prova_id)
    return Response(status_code=204)
