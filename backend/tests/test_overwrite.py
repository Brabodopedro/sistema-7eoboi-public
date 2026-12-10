from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.resultado import Resultado, ResultadoTipo


CSV = """numero,competidor_1,competidor_2
1,Pedro Obara,Joao Silva
2,Carlos Souza,Marcos Lima
"""


def _prova_iniciada(client: TestClient) -> dict:
    prova = client.post(
        "/api/provas",
        json={"nome": "Sobrescrita", "data": "2026-08-14", "tempo_maximo_ms": 60000},
    ).json()
    client.post(
        f"/api/provas/{prova['id']}/importar-csv",
        files={"arquivo": ("duplas.csv", CSV, "text/csv")},
    )
    return client.post(f"/api/provas/{prova['id']}/iniciar").json()


def test_sobrescreve_resultado_normal(client: TestClient, db: Session) -> None:
    prova = _prova_iniciada(client)
    dupla_id = prova["duplas"][0]["id"]
    client.post(
        f"/api/duplas/{dupla_id}/resultado",
        json={
            "tipo": "NORMAL",
            "quantidade_boies": 5,
            "primeiro_boi": 1,
            "tempo_final_ms": 40000,
            "modo": "EXECUCAO",
        },
    )
    resp = client.post(
        f"/api/duplas/{dupla_id}/resultado",
        json={
            "tipo": "NORMAL",
            "quantidade_boies": 7,
            "primeiro_boi": 2,
            "tempo_final_ms": 50000,
            "modo": "EXECUCAO",
        },
    )
    assert resp.status_code == 200
    rows = db.query(Resultado).filter(Resultado.dupla_id == dupla_id).all()
    assert len(rows) == 1
    assert rows[0].quantidade_boies == 7
    assert rows[0].tempo_final_ms == 50000
    assert rows[0].tipo == ResultadoTipo.NORMAL


def test_resultado_normal_depois_sat(client: TestClient, db: Session) -> None:
    prova = _prova_iniciada(client)
    dupla_id = prova["duplas"][0]["id"]
    client.post(
        f"/api/duplas/{dupla_id}/resultado",
        json={
            "tipo": "NORMAL",
            "quantidade_boies": 5,
            "primeiro_boi": 1,
            "tempo_final_ms": 40000,
        },
    )
    resp = client.post(
        f"/api/duplas/{dupla_id}/resultado",
        json={"tipo": "SAT"},
    )
    assert resp.status_code == 200
    rows = db.query(Resultado).filter(Resultado.dupla_id == dupla_id).all()
    assert len(rows) == 1
    assert rows[0].tipo == ResultadoTipo.SAT
    assert rows[0].tempo_final_ms is None
    assert rows[0].quantidade_boies is None
    assert rows[0].primeiro_boi is None
    assert rows[0].ultimo_boi is None


def test_sat_depois_resultado_normal(client: TestClient, db: Session) -> None:
    prova = _prova_iniciada(client)
    dupla_id = prova["duplas"][0]["id"]
    client.post(f"/api/duplas/{dupla_id}/resultado", json={"tipo": "SAT"})
    resp = client.post(
        f"/api/duplas/{dupla_id}/resultado",
        json={
            "tipo": "NORMAL",
            "quantidade_boies": 4,
            "primeiro_boi": 3,
            "tempo_final_ms": 38123,
        },
    )
    assert resp.status_code == 200
    rows = db.query(Resultado).filter(Resultado.dupla_id == dupla_id).all()
    assert len(rows) == 1
    assert rows[0].tipo == ResultadoTipo.NORMAL
    assert rows[0].quantidade_boies == 4
    assert rows[0].tempo_final_ms == 38123
    assert rows[0].ultimo_boi == 6
