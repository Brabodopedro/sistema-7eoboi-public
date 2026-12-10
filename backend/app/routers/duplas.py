from uuid import UUID

from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import DuplaOut, DuplaUpdate, ResultadoUpsert, SalvarResultadoOut
from app.services import dupla_service
from app.services.resultado_service import salvar_resultado

router = APIRouter(prefix="/duplas", tags=["duplas"])


@router.patch("/{dupla_id}", response_model=DuplaOut)
def atualizar(
    dupla_id: UUID,
    payload: DuplaUpdate,
    db: Session = Depends(get_db),
) -> DuplaOut:
    dupla = dupla_service.atualizar_dupla(
        db, dupla_id, payload.model_dump(exclude_unset=True)
    )
    return DuplaOut.model_validate(dupla)


@router.delete("/{dupla_id}", status_code=204)
def excluir(dupla_id: UUID, db: Session = Depends(get_db)) -> Response:
    dupla_service.excluir_dupla(db, dupla_id)
    return Response(status_code=204)


@router.delete("/{dupla_id}/resultado", response_model=DuplaOut)
def resetar_resultado(dupla_id: UUID, db: Session = Depends(get_db)) -> DuplaOut:
    dupla = dupla_service.resetar_resultado(db, dupla_id)
    return DuplaOut.model_validate(dupla)


@router.post("/{dupla_id}/resultado", response_model=SalvarResultadoOut)
def upsert_resultado(
    dupla_id: UUID,
    payload: ResultadoUpsert,
    db: Session = Depends(get_db),
) -> SalvarResultadoOut:
    data = salvar_resultado(
        db,
        dupla_id,
        tipo=payload.tipo,
        quantidade_boies=payload.quantidade_boies,
        primeiro_boi=payload.primeiro_boi,
        tempo_final_ms=payload.tempo_final_ms,
        modo=payload.modo,
    )
    proxima = data["proxima_dupla"]
    return SalvarResultadoOut(
        resultado=data["resultado"],
        prova_status=data["prova_status"],
        proxima_dupla=DuplaOut.model_validate(proxima) if proxima else None,
        ir_para_revisao=data["ir_para_revisao"],
    )
