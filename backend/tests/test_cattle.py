from app.services.cattle import calcular_ultimo_boi, montar_resultado_normal, montar_resultado_sat


def test_ultimo_boi_7_e_5_igual_1() -> None:
    assert calcular_ultimo_boi(7, 5) == 1


def test_ultimo_boi_9_e_2_igual_0() -> None:
    assert calcular_ultimo_boi(9, 2) == 0


def test_quantidade_zero_retorna_none() -> None:
    assert calcular_ultimo_boi(4, 0) is None


def test_dez_bois_fecha_o_ciclo() -> None:
    assert calcular_ultimo_boi(7, 10) == 6


def test_rejeita_mais_de_dez_bois() -> None:
    try:
        calcular_ultimo_boi(1, 11)
        raise AssertionError("deveria rejeitar")
    except ValueError as exc:
        assert "10" in str(exc)


def test_montar_sat_zera_campos() -> None:
    dados = montar_resultado_sat()
    assert dados == {
        "tipo": "SAT",
        "quantidade_boies": None,
        "primeiro_boi": None,
        "ultimo_boi": None,
        "tempo_final_ms": None,
    }


def test_montar_normal_usa_tempo_do_ultimo_boi() -> None:
    dados = montar_resultado_normal(
        quantidade_boies=5, primeiro_boi=7, tempo_final_ms=48421
    )
    assert dados["tipo"] == "NORMAL"
    assert dados["quantidade_boies"] == 5
    assert dados["primeiro_boi"] == 7
    assert dados["ultimo_boi"] == 1
    assert dados["tempo_final_ms"] == 48421
