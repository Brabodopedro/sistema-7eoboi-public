from fastapi import Depends, Request
from sqlalchemy.orm import Session

from app.database import get_db
from app.errors import DomainError
from app.models.usuario import Perfil, Usuario
from app.services import auth_service


def get_current_usuario(request: Request, db: Session = Depends(get_db)) -> Usuario:
    token = request.cookies.get(auth_service.COOKIE_NAME)
    if not token:
        header = request.headers.get("Authorization", "")
        if header.startswith("Bearer "):
            token = header.removeprefix("Bearer ").strip()
    if not token:
        raise DomainError("Não autenticado", 401)
    return auth_service.usuario_do_token(db, token)


def require_admin(usuario: Usuario = Depends(get_current_usuario)) -> Usuario:
    if usuario.perfil != Perfil.ADMIN:
        raise DomainError("Acesso restrito ao administrador", 403)
    return usuario
