from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.dupla import Dupla
from app.models.prova import Prova
from app.models.resultado import Resultado


CSV = """numero,competidor_1,competidor_2
1,A,B
2,C,D
"""


def _criar_prova(client: TestClient, nome: str) -> dict:
    prova = client.post(
        "/api/provas",
        json={"nome": nome, "data": "2026-08-14", "tempo_maximo_ms": 60000},
    ).json()
    client.post(
        f"/api/provas/{prova['id']}/importar-csv",
        files={"arquivo": ("duplas.csv", CSV, "text/csv")},
    )
    return prova


def test_somente_uma_prova_ativa(client: TestClient) -> None:
    prova_a = _criar_prova(client, "Prova A")
    prova_b = _criar_prova(client, "Prova B")
    start_a = client.post(f"/api/provas/{prova_a['id']}/iniciar")
    assert start_a.status_code == 200
    assert start_a.json()["status"] == "EM_EXECUCAO"

    start_b = client.post(f"/api/provas/{prova_b['id']}/iniciar")
    assert start_b.status_code == 409
    assert "ativa" in start_b.json()["detail"].lower()


def test_finalizar_em_execucao_libera_proxima(client: TestClient, db: Session) -> None:
    prova_a = _criar_prova(client, "Prova A")
    prova_b = _criar_prova(client, "Prova B")
    iniciada = client.post(f"/api/provas/{prova_a['id']}/iniciar").json()
    dupla_id = iniciada["duplas"][0]["id"]
    client.post(
        f"/api/duplas/{dupla_id}/resultado",
        json={
            "tipo": "NORMAL",
            "quantidade_boies": 4,
            "primeiro_boi": 1,
            "tempo_final_ms": 32100,
        },
    )

    fim = client.post(f"/api/provas/{prova_a['id']}/finalizar")
    assert fim.status_code == 200
    assert fim.json()["status"] == "FINALIZADA"
    assert fim.json()["total_resultados"] == 1
    assert client.get("/api/provas/ativa").json() is None

    start_b = client.post(f"/api/provas/{prova_b['id']}/iniciar")
    assert start_b.status_code == 200
    assert start_b.json()["status"] == "EM_EXECUCAO"

    consulta = client.get(f"/api/provas/{prova_a['id']}").json()
    assert consulta["status"] == "FINALIZADA"
    assert consulta["duplas"][0]["resultado"]["tempo_final_ms"] == 32100


def test_reabrir_prova_finalizada(client: TestClient) -> None:
    prova = _criar_prova(client, "Reabrir")
    iniciada = client.post(f"/api/provas/{prova['id']}/iniciar").json()
    dupla_id = iniciada["duplas"][0]["id"]
    client.post(
        f"/api/duplas/{dupla_id}/resultado",
        json={
            "tipo": "NORMAL",
            "quantidade_boies": 4,
            "primeiro_boi": 1,
            "tempo_final_ms": 32100,
        },
    )
    client.post(f"/api/provas/{prova['id']}/finalizar")

    reaberta = client.post(f"/api/provas/{prova['id']}/iniciar")
    assert reaberta.status_code == 200
    body = reaberta.json()
    assert body["status"] == "EM_EXECUCAO"
    assert body["duplas"][0]["resultado"]["tempo_final_ms"] == 32100
    assert client.get("/api/provas/ativa").json()["id"] == prova["id"]


def test_iniciar_prova_ja_ativa_e_idempotente(client: TestClient) -> None:
    prova = _criar_prova(client, "Ativa")
    primeiro = client.post(f"/api/provas/{prova['id']}/iniciar")
    segundo = client.post(f"/api/provas/{prova['id']}/iniciar")
    assert primeiro.status_code == 200
    assert segundo.status_code == 200
    assert segundo.json()["status"] == "EM_EXECUCAO"


def test_excluir_prova_remove_dados(client: TestClient, db: Session) -> None:
    prova = _criar_prova(client, "Para excluir")
    prova_id = prova["id"]
    iniciada = client.post(f"/api/provas/{prova_id}/iniciar").json()
    client.post(
        f"/api/duplas/{iniciada['duplas'][0]['id']}/resultado",
        json={
            "tipo": "NORMAL",
            "quantidade_boies": 3,
            "primeiro_boi": 2,
            "tempo_final_ms": 22100,
        },
    )
    client.post(
        f"/api/duplas/{iniciada['duplas'][1]['id']}/resultado",
        json={"tipo": "SAT"},
    )

    resp = client.delete(f"/api/provas/{prova_id}")
    assert resp.status_code == 204
    assert client.get(f"/api/provas/{prova_id}").status_code == 404
    assert db.query(Prova).filter(Prova.id == prova_id).count() == 0
    assert db.query(Dupla).filter(Dupla.prova_id == prova_id).count() == 0
    assert db.query(Resultado).filter(Resultado.prova_id == prova_id).count() == 0
    assert client.get("/api/provas/ativa").json() is None
