from fastapi.testclient import TestClient


def test_login_invalido(client: TestClient) -> None:
    resp = client.post(
        "/api/auth/login",
        json={"email": "admin@test.local", "senha": "errada"},
    )
    assert resp.status_code == 401


def test_me_retorna_admin(client: TestClient) -> None:
    resp = client.get("/api/auth/me")
    assert resp.status_code == 200
    body = resp.json()
    assert body["email"] == "admin@test.local"
    assert body["perfil"] == "ADMIN"


def test_provas_exigem_login() -> None:
    from app.main import app

    with TestClient(app) as anon:
        resp = anon.get("/api/provas")
        assert resp.status_code == 401


def test_health_publico() -> None:
    from app.main import app

    with TestClient(app) as anon:
        resp = anon.get("/api/health")
        assert resp.status_code == 200


def test_logout_remove_sessao(client: TestClient) -> None:
    saida = client.post("/api/auth/logout")
    assert saida.status_code == 204
    resp = client.get("/api/provas")
    assert resp.status_code == 401
