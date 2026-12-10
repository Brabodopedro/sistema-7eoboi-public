MAX_BOIS = 10


def calcular_ultimo_boi(primeiro_boi: int, quantidade_boies: int) -> int | None:
    if quantidade_boies <= 0:
        return None
    if quantidade_boies > MAX_BOIS:
        raise ValueError("quantidade_boies não pode ser maior que 10")
    if primeiro_boi < 0 or primeiro_boi > 9:
        raise ValueError("primeiro_boi deve estar entre 0 e 9")
    return (primeiro_boi + quantidade_boies - 1) % 10


def montar_resultado_sat() -> dict:
    return {
        "tipo": "SAT",
        "quantidade_boies": None,
        "primeiro_boi": None,
        "ultimo_boi": None,
        "tempo_final_ms": None,
    }


def montar_resultado_normal(
    *,
    quantidade_boies: int,
    primeiro_boi: int,
    tempo_final_ms: int | None,
) -> dict:
    ultimo = calcular_ultimo_boi(primeiro_boi, quantidade_boies)
    tempo = None if quantidade_boies == 0 else tempo_final_ms
    if quantidade_boies > 0 and tempo is None:
        raise ValueError("tempo_final_ms é obrigatório quando há bois registrados")
    return {
        "tipo": "NORMAL",
        "quantidade_boies": quantidade_boies,
        "primeiro_boi": primeiro_boi if quantidade_boies > 0 else primeiro_boi,
        "ultimo_boi": ultimo,
        "tempo_final_ms": tempo,
    }
