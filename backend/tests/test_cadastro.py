from fastapi.testclient import TestClient


def test_fluxo_cadastro_csv_e_consulta(client: TestClient) -> None:
    created = client.post(
        "/api/provas",
        json={"nome": "Etapa Agosto", "data": "2026-08-14"},
    )
    assert created.status_code == 201
    prova = created.json()
    assert prova["tempo_maximo_ms"] == 60000
    assert prova["status"] == "CADASTRADA"

    csv = """numero,competidor_1,competidor_2,cavalo_1,cavalo_2
1,Pedro Obara,Joao Silva,Trovao,Relampago
2,Carlos Souza,Marcos Lima,,
3,Ana Paula,Bruno Costa,Estrela,Vento
"""
    imported = client.post(
        f"/api/provas/{prova['id']}/importar-csv",
        files={"arquivo": ("duplas.csv", csv, "text/csv")},
    )
    assert imported.status_code == 200
    assert imported.json()["total"] == 3

    detalhe = client.get(f"/api/provas/{prova['id']}").json()
    assert detalhe["duplas"][1]["cavalo_1"] is None
    assert detalhe["total_duplas"] == 3
