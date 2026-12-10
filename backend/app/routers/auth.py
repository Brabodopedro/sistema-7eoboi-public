from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.deps import get_current_usuario
from app.models.usuario import Usuario
from app.schemas import LoginIn, UsuarioOut
from app.services import auth_service

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=UsuarioOut)
def login(payload: LoginIn, response: Response, db: Session = Depends(get_db)) -> UsuarioOut:
    usuario = auth_service.autenticar(db, payload.email, payload.senha)
    token = auth_service.criar_token(usuario)
    response.set_cookie(
        key=auth_service.COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        secure=settings.cookie_secure,
        max_age=auth_service.TOKEN_DIAS * 24 * 60 * 60,
        path="/",
    )
    return UsuarioOut.model_validate(usuario)


@router.post("/logout", status_code=204)
def logout(response: Response) -> None:
    response.delete_cookie(
        key=auth_service.COOKIE_NAME,
        path="/",
        samesite="lax",
        secure=settings.cookie_secure,
        httponly=True,
    )


@router.get("/me", response_model=UsuarioOut)
def me(usuario: Usuario = Depends(get_current_usuario)) -> UsuarioOut:
    return UsuarioOut.model_validate(usuario)
