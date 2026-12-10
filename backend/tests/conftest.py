from sqlalchemy import create_engine, text
from sqlalchemy.engine import Engine
from sqlalchemy.engine.url import make_url
from sqlalchemy.orm import Session, sessionmaker
import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.database import Base, get_db
from app.main import app
from app.models import Configuracao, Dupla, Prova, Resultado, Usuario  # noqa: F401


def _ensure_database(url_str: str) -> None:
    url = make_url(url_str)
    db_name = url.database
    admin_url = url.set(database="postgres")
    engine = create_engine(admin_url, isolation_level="AUTOCOMMIT")
    with engine.connect() as conn:
        exists = conn.execute(
            text("SELECT 1 FROM pg_database WHERE datname = :name"),
            {"name": db_name},
        ).scalar()
        if not exists:
            conn.execute(text(f'CREATE DATABASE "{db_name}"'))
    engine.dispose()


@pytest.fixture(scope="session")
def engine() -> Engine:
    _ensure_database(settings.test_database_url)
    eng = create_engine(settings.test_database_url, pool_pre_ping=True)
    Base.metadata.drop_all(eng)
    Base.metadata.create_all(eng)
    yield eng
    eng.dispose()


@pytest.fixture(autouse=True)
def _clean_tables(engine: Engine) -> None:
    yield
    with engine.begin() as conn:
        conn.execute(text("DELETE FROM resultados"))
        conn.execute(text("DELETE FROM duplas"))
        conn.execute(text("DELETE FROM provas"))
        conn.execute(text("DELETE FROM configuracoes"))
        conn.execute(text("DELETE FROM usuarios"))


@pytest.fixture()
def db(engine: Engine) -> Session:
    SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture()
def client(db: Session) -> TestClient:
    from app.models.usuario import Perfil, Usuario
    from app.services.auth_service import hash_senha

    admin = Usuario(
        nome="Admin Teste",
        email="admin@test.local",
        senha_hash=hash_senha("testpass1"),
        perfil=Perfil.ADMIN,
        ativo=True,
    )
    db.add(admin)
    db.commit()

    def override_get_db():
        try:
            yield db
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        login = test_client.post(
            "/api/auth/login",
            json={"email": "admin@test.local", "senha": "testpass1"},
        )
        assert login.status_code == 200
        yield test_client
    app.dependency_overrides.clear()
