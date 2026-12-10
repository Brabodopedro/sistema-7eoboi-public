from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import ConfiguracaoOut, ConfiguracaoUpdate
from app.services import config_service

router = APIRouter(prefix="/configuracoes", tags=["configuracoes"])


@router.get("", response_model=ConfiguracaoOut)
def obter(db: Session = Depends(get_db)) -> ConfiguracaoOut:
    return ConfiguracaoOut.model_validate(config_service.obter_ou_criar(db))


@router.put("", response_model=ConfiguracaoOut)
def atualizar(
    payload: ConfiguracaoUpdate, db: Session = Depends(get_db)
) -> ConfiguracaoOut:
    config = config_service.atualizar_configuracao(
        db,
        iniciar_key=payload.iniciar_key,
        iniciar_code=payload.iniciar_code,
        boi_passou_key=payload.boi_passou_key,
        boi_passou_code=payload.boi_passou_code,
        sat_key=payload.sat_key,
        sat_code=payload.sat_code,
    )
    return ConfiguracaoOut.model_validate(config)
