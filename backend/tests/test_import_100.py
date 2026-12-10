from fastapi.testclient import TestClient


def _csv_100() -> str:
    linhas = ["numero,competidor_1,competidor_2,cavalo_1,cavalo_2"]
    for i in range(1, 101):
        if i % 3 == 0:
            linhas.append(f"{i},Competidor A{i:03d},Competidor B{i:03d},,")
        else:
            linhas.append(
                f"{i},Competidor A{i:03d},Competidor B{i:03d},Cavalo A{i},Cavalo B{i}"
            )
    return "\n".join(linhas) + "\n"


def test_importa_100_duplas(client: TestClient) -> None:
    prova = client.post(
        "/api/provas",
        json={"nome": "Etapa Agosto", "data": "2026-08-14", "tempo_maximo_ms": 60000},
    ).json()
    resp = client.post(
        f"/api/provas/{prova['id']}/importar-csv",
        files={"arquivo": ("duplas-100.csv", _csv_100(), "text/csv")},
    )
    assert resp.status_code == 200
    assert resp.json()["total"] == 100
    detalhe = client.get(f"/api/provas/{prova['id']}").json()
    assert detalhe["total_duplas"] == 100
    assert detalhe["duplas"][0]["numero"] == 1
    assert detalhe["duplas"][-1]["numero"] == 100
