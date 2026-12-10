from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.dupla import Dupla
from app.models.prova import Prova
from app.models.resultado import Resultado


CSV = """numero,competidor_1,competidor_2,cavalo_1,cavalo_2
1,Pedro,Joao,Trovao,Relampago
2,Carlos,Marcos,,
19,Ana,Bruno,Estrela,Vento
"""


def _criar_prova(client: TestClient) -> dict:
    prova = client.post(
        "/api/provas",
        json={"nome": "Etapa", "data": "2026-08-14", "tempo_maximo_ms": 60000},
    ).json()
    client.post(
        f"/api/provas/{prova['id']}/importar-csv",
        files={"arquivo": ("duplas.csv", CSV, "text/csv")},
    )
    return client.get(f"/api/provas/{prova['id']}").json()


def test_editar_dupla(client: TestClient) -> None:
    prova = _criar_prova(client)
    alvo = next(d for d in prova["duplas"] if d["numero"] == 19)
    resp = client.patch(
        f"/api/duplas/{alvo['id']}",
        json={
            "competidor_1": "Ana Paula",
            "cavalo_2": "Lua",
        },
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["competidor_1"] == "Ana Paula"
    assert body["competidor_2"] == "Bruno"
    assert body["cavalo_2"] == "Lua"
    assert body["numero"] == 19


def test_editar_numero_duplicado(client: TestClient) -> None:
    prova = _criar_prova(client)
    alvo = next(d for d in prova["duplas"] if d["numero"] == 19)
    resp = client.patch(f"/api/duplas/{alvo['id']}", json={"numero": 1})
    assert resp.status_code == 409


def test_excluir_dupla_remove_resultado(client: TestClient, db: Session) -> None:
    prova = _criar_prova(client)
    iniciada = client.post(f"/api/provas/{prova['id']}/iniciar").json()
    alvo = next(d for d in iniciada["duplas"] if d["numero"] == 19)
    client.post(
        f"/api/duplas/{alvo['id']}/resultado",
        json={
            "tipo": "NORMAL",
            "quantidade_boies": 4,
            "primeiro_boi": 1,
            "tempo_final_ms": 22100,
        },
    )
    resp = client.delete(f"/api/duplas/{alvo['id']}")
    assert resp.status_code == 204
    assert db.query(Dupla).filter(Dupla.id == alvo["id"]).count() == 0
    assert db.query(Resultado).filter(Resultado.dupla_id == alvo["id"]).count() == 0
    restante = db.query(Prova).filter(Prova.id == prova["id"]).one()
    assert restante is not None
    assert db.query(Dupla).filter(Dupla.prova_id == prova["id"]).count() == 2


def test_resetar_resultado_volta_execucao(client: TestClient, db: Session) -> None:
    prova = _criar_prova(client)
    iniciada = client.post(f"/api/provas/{prova['id']}/iniciar").json()
    for dupla in iniciada["duplas"]:
        client.post(
            f"/api/duplas/{dupla['id']}/resultado",
            json={"tipo": "SAT"},
        )
    assert client.get("/api/provas/ativa").json()["status"] == "EM_REVISAO"

    alvo = next(d for d in iniciada["duplas"] if d["numero"] == 19)
    resp = client.delete(f"/api/duplas/{alvo['id']}/resultado")
    assert resp.status_code == 200
    assert resp.json()["resultado"] is None
    assert db.query(Resultado).filter(Resultado.dupla_id == alvo["id"]).count() == 0
    assert client.get("/api/provas/ativa").json()["status"] == "EM_EXECUCAO"


def test_resetar_sem_resultado(client: TestClient) -> None:
    prova = _criar_prova(client)
    alvo = next(d for d in prova["duplas"] if d["numero"] == 19)
    resp = client.delete(f"/api/duplas/{alvo['id']}/resultado")
    assert resp.status_code == 400
