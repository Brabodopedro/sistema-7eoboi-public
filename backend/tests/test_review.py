from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.resultado import Resultado


CSV = """numero,competidor_1,competidor_2
1,Pedro,Joao
2,Carlos,Marcos
3,Ana,Bruno
"""


def test_revisao_sobrescreve_e_nao_avanca(client: TestClient, db: Session) -> None:
    prova = client.post(
        "/api/provas",
        json={"nome": "Revisao", "data": "2026-08-14", "tempo_maximo_ms": 60000},
    ).json()
    client.post(
        f"/api/provas/{prova['id']}/importar-csv",
        files={"arquivo": ("duplas.csv", CSV, "text/csv")},
    )
    detalhe = client.post(f"/api/provas/{prova['id']}/iniciar").json()

    for dupla in detalhe["duplas"]:
        client.post(
            f"/api/duplas/{dupla['id']}/resultado",
            json={
                "tipo": "NORMAL",
                "quantidade_boies": 5,
                "primeiro_boi": 1,
                "tempo_final_ms": 47321,
                "modo": "EXECUCAO",
            },
        )

    ativa = client.get("/api/provas/ativa").json()
    assert ativa["status"] == "EM_REVISAO"

    alvo = next(d for d in ativa["duplas"] if d["numero"] == 2)
    resp = client.post(
        f"/api/duplas/{alvo['id']}/resultado",
        json={
            "tipo": "NORMAL",
            "quantidade_boies": 6,
            "primeiro_boi": 2,
            "tempo_final_ms": 51332,
            "modo": "REVISAO",
        },
    )
    body = resp.json()
    assert body["ir_para_revisao"] is False
    assert body["proxima_dupla"] is None
    assert body["prova_status"] == "EM_REVISAO"
    assert body["resultado"]["quantidade_boies"] == 6
    assert body["resultado"]["tempo_final_ms"] == 51332

    rows = db.query(Resultado).filter(Resultado.dupla_id == alvo["id"]).all()
    assert len(rows) == 1

    sat = client.post(
        f"/api/duplas/{alvo['id']}/resultado",
        json={"tipo": "SAT", "modo": "REVISAO"},
    )
    assert sat.json()["resultado"]["tipo"] == "SAT"
    assert sat.json()["prova_status"] == "EM_REVISAO"

    fim = client.post(f"/api/provas/{prova['id']}/finalizar")
    assert fim.status_code == 200
    assert fim.json()["status"] == "FINALIZADA"
    assert client.get("/api/provas/ativa").json() is None
