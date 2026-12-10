from fastapi.testclient import TestClient


def _payload(**overrides: str) -> dict[str, str]:
    data = {
        "iniciar_key": "F7",
        "iniciar_code": "F7",
        "boi_passou_key": "F8",
        "boi_passou_code": "F8",
        "sat_key": "F9",
        "sat_code": "F9",
    }
    data.update(overrides)
    return data


def test_conflito_de_atalhos(client: TestClient) -> None:
    atual = client.get("/api/configuracoes")
    assert atual.status_code == 200
    body = atual.json()
    assert body["iniciar_code"] == "F7"
    assert body["boi_passou_code"] == "F8"
    assert body["sat_code"] == "F9"

    ok = client.put("/api/configuracoes", json=_payload())
    assert ok.status_code == 200

    conflito = client.put(
        "/api/configuracoes",
        json=_payload(sat_key="F8", sat_code="F8"),
    )
    assert conflito.status_code == 400
    assert "F8" in conflito.json()["detail"]
    assert "BOI PASSOU" in conflito.json()["detail"]


def test_conflito_iniciar_com_boi_passou(client: TestClient) -> None:
    conflito = client.put(
        "/api/configuracoes",
        json=_payload(iniciar_key="F8", iniciar_code="F8"),
    )
    assert conflito.status_code == 400
    assert "INICIAR" in conflito.json()["detail"]
