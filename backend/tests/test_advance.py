from fastapi.testclient import TestClient


def _csv(n: int) -> str:
    linhas = ["numero,competidor_1,competidor_2"]
    for i in range(1, n + 1):
        linhas.append(f"{i},Comp A{i},Comp B{i}")
    return "\n".join(linhas) + "\n"


def test_avanco_automatico_para_proxima_dupla(client: TestClient) -> None:
    prova = client.post(
        "/api/provas",
        json={"nome": "Avanco", "data": "2026-08-14", "tempo_maximo_ms": 60000},
    ).json()
    client.post(
        f"/api/provas/{prova['id']}/importar-csv",
        files={"arquivo": ("duplas.csv", _csv(16), "text/csv")},
    )
    detalhe = client.post(f"/api/provas/{prova['id']}/iniciar").json()
    dupla_15 = next(d for d in detalhe["duplas"] if d["numero"] == 15)
    resp = client.post(
        f"/api/duplas/{dupla_15['id']}/resultado",
        json={
            "tipo": "NORMAL",
            "quantidade_boies": 3,
            "primeiro_boi": 1,
            "tempo_final_ms": 20000,
            "modo": "EXECUCAO",
        },
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["proxima_dupla"]["numero"] == 16
    assert body["ir_para_revisao"] is False
    assert body["prova_status"] == "EM_EXECUCAO"


def test_ultima_dupla_vai_para_revisao(client: TestClient) -> None:
    prova = client.post(
        "/api/provas",
        json={"nome": "Ultima", "data": "2026-08-14", "tempo_maximo_ms": 60000},
    ).json()
    client.post(
        f"/api/provas/{prova['id']}/importar-csv",
        files={"arquivo": ("duplas.csv", _csv(3), "text/csv")},
    )
    detalhe = client.post(f"/api/provas/{prova['id']}/iniciar").json()
    ultima = detalhe["duplas"][-1]
    resp = client.post(
        f"/api/duplas/{ultima['id']}/resultado",
        json={"tipo": "SAT", "modo": "EXECUCAO"},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["ir_para_revisao"] is True
    assert body["proxima_dupla"] is None
    assert body["prova_status"] == "EM_REVISAO"
