from fastapi.testclient import TestClient


CSV = """numero,competidor_1,competidor_2
1,Pedro Obara,Joao Silva
2,Carlos Souza,Marcos Lima
"""


def test_rejeita_mais_de_10_bois(client: TestClient) -> None:
    prova = client.post(
        "/api/provas",
        json={"nome": "Max bois", "data": "2026-08-14", "tempo_maximo_ms": 60000},
    ).json()
    client.post(
        f"/api/provas/{prova['id']}/importar-csv",
        files={"arquivo": ("duplas.csv", CSV, "text/csv")},
    )
    detalhe = client.post(f"/api/provas/{prova['id']}/iniciar").json()
    dupla_id = detalhe["duplas"][0]["id"]
    resp = client.post(
        f"/api/duplas/{dupla_id}/resultado",
        json={
            "tipo": "NORMAL",
            "quantidade_boies": 11,
            "primeiro_boi": 1,
            "tempo_final_ms": 50000,
        },
    )
    assert resp.status_code == 422


def test_aceita_exatamente_10_bois(client: TestClient) -> None:
    prova = client.post(
        "/api/provas",
        json={"nome": "Dez bois", "data": "2026-08-14", "tempo_maximo_ms": 60000},
    ).json()
    client.post(
        f"/api/provas/{prova['id']}/importar-csv",
        files={"arquivo": ("duplas.csv", CSV, "text/csv")},
    )
    detalhe = client.post(f"/api/provas/{prova['id']}/iniciar").json()
    dupla_id = detalhe["duplas"][0]["id"]
    resp = client.post(
        f"/api/duplas/{dupla_id}/resultado",
        json={
            "tipo": "NORMAL",
            "quantidade_boies": 10,
            "primeiro_boi": 7,
            "tempo_final_ms": 55123,
        },
    )
    assert resp.status_code == 200
    body = resp.json()["resultado"]
    assert body["quantidade_boies"] == 10
    assert body["primeiro_boi"] == 7
    assert body["ultimo_boi"] == 6
    assert body["tempo_final_ms"] == 55123
