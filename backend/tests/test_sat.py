from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.resultado import Resultado, ResultadoTipo


CSV = """numero,competidor_1,competidor_2,cavalo_1,cavalo_2
1,Pedro Obara,Joao Silva,Trovao,Relampago
2,Carlos Souza,Marcos Lima,,
"""


def _criar_prova_iniciada(client: TestClient, nome: str = "Etapa Teste") -> dict:
    prova = client.post(
        "/api/provas",
        json={"nome": nome, "data": "2026-08-14", "tempo_maximo_ms": 60000},
    ).json()
    client.post(
        f"/api/provas/{prova['id']}/importar-csv",
        files={"arquivo": ("duplas.csv", CSV, "text/csv")},
    )
    detalhe = client.post(f"/api/provas/{prova['id']}/iniciar").json()
    return detalhe


def test_sat_persiste_campos_nulos(client: TestClient, db: Session) -> None:
    prova = _criar_prova_iniciada(client)
    dupla = prova["duplas"][0]
    resp = client.post(
        f"/api/duplas/{dupla['id']}/resultado",
        json={"tipo": "SAT", "modo": "EXECUCAO"},
    )
    assert resp.status_code == 200
    resultado = resp.json()["resultado"]
    assert resultado["tipo"] == "SAT"
    assert resultado["quantidade_boies"] is None
    assert resultado["primeiro_boi"] is None
    assert resultado["ultimo_boi"] is None
    assert resultado["tempo_final_ms"] is None

    row = db.get(Resultado, resultado["id"])
    db.refresh(row)
    assert row.tipo == ResultadoTipo.SAT
    assert row.quantidade_boies is None
    assert row.primeiro_boi is None
    assert row.ultimo_boi is None
    assert row.tempo_final_ms is None
