from datetime import datetime, timedelta, timezone
from uuid import UUID

import bcrypt
import jwt
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import settings
from app.errors import DomainError
from app.models.usuario import Perfil, Usuario

COOKIE_NAME = "7eoboi_token"
TOKEN_DIAS = 7


def hash_senha(senha: str) -> str:
    return bcrypt.hashpw(senha.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verificar_senha(senha: str, senha_hash: str) -> bool:
    return bcrypt.checkpw(senha.encode("utf-8"), senha_hash.encode("utf-8"))


def criar_token(usuario: Usuario) -> str:
    payload = {
        "sub": str(usuario.id),
        "perfil": usuario.perfil.value,
        "exp": datetime.now(timezone.utc) + timedelta(days=TOKEN_DIAS),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm="HS256")


def usuario_do_token(db: Session, token: str) -> Usuario:
    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=["HS256"])
        user_id = UUID(payload["sub"])
    except (jwt.PyJWTError, ValueError, KeyError) as exc:
        raise DomainError("Sessão inválida", 401) from exc

    usuario = db.get(Usuario, user_id)
    if not usuario or not usuario.ativo:
        raise DomainError("Não autenticado", 401)
    return usuario


def autenticar(db: Session, email: str, senha: str) -> Usuario:
    usuario = db.scalar(select(Usuario).where(Usuario.email == email.strip().lower()))
    if not usuario or not usuario.ativo or not verificar_senha(senha, usuario.senha_hash):
        raise DomainError("E-mail ou senha inválidos", 401)
    return usuario


def garantir_admin(db: Session) -> Usuario:
    existente = db.scalar(
        select(Usuario).where(Usuario.email == settings.admin_email.strip().lower())
    )
    if existente:
        return existente
    admin = Usuario(
        nome=settings.admin_nome.strip() or "Administrador",
        email=settings.admin_email.strip().lower(),
        senha_hash=hash_senha(settings.admin_password),
        perfil=Perfil.ADMIN,
        ativo=True,
    )
    db.add(admin)
    db.commit()
    db.refresh(admin)
    return admin
