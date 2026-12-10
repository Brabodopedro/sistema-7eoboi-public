from sqlalchemy.orm import Session

from app.errors import DomainError
from app.models.configuracao import SINGLETON_ID, Configuracao


def obter_ou_criar(db: Session) -> Configuracao:
    config = db.get(Configuracao, SINGLETON_ID)
    if config:
        return config
    config = Configuracao(
        id=SINGLETON_ID,
        iniciar_key="F7",
        iniciar_code="F7",
        boi_passou_key="F8",
        boi_passou_code="F8",
        sat_key="F9",
        sat_code="F9",
    )
    db.add(config)
    db.commit()
    db.refresh(config)
    return config


def _rejeitar_conflitos(atalhos: list[tuple[str, str, str]]) -> None:
    vistos: dict[str, str] = {}
    for code, label, nome in atalhos:
        chave = code.strip()
        if chave in vistos:
            raise DomainError(
                f"A tecla {label.strip() or chave} já está sendo utilizada por {vistos[chave]}."
            )
        vistos[chave] = nome


def atualizar_configuracao(
    db: Session,
    *,
    iniciar_key: str,
    iniciar_code: str,
    boi_passou_key: str,
    boi_passou_code: str,
    sat_key: str,
    sat_code: str,
) -> Configuracao:
    _rejeitar_conflitos(
        [
            (iniciar_code, iniciar_key, "INICIAR"),
            (boi_passou_code, boi_passou_key, "BOI PASSOU"),
            (sat_code, sat_key, "SAT"),
        ]
    )

    config = obter_ou_criar(db)
    config.iniciar_key = iniciar_key.strip()
    config.iniciar_code = iniciar_code.strip()
    config.boi_passou_key = boi_passou_key.strip()
    config.boi_passou_code = boi_passou_code.strip()
    config.sat_key = sat_key.strip()
    config.sat_code = sat_code.strip()
    db.commit()
    db.refresh(config)
    return config
