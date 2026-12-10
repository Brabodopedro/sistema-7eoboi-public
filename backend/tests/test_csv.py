import pytest

from app.errors import CsvValidationError
from app.services.csv_import import parse_csv_duplas


CSV_OK = """numero,competidor_1,competidor_2,cavalo_1,cavalo_2
1,Pedro Obara,Joao Silva,Trovao,Relampago
2,Carlos Souza,Marcos Lima,,
3,Ana Paula,Bruno Costa,Estrela,Vento
"""


def test_importa_csv_valido_com_cavalo_opcional() -> None:
    duplas = parse_csv_duplas(CSV_OK)
    assert len(duplas) == 3
    assert duplas[0]["numero"] == 1
    assert duplas[0]["cavalo_1"] == "Trovao"
    assert duplas[1]["cavalo_1"] is None
    assert duplas[1]["cavalo_2"] is None
    assert duplas[2]["ordem"] == 3


def test_rejeita_cabecalho_obrigatorio_ausente() -> None:
    with pytest.raises(CsvValidationError) as exc:
        parse_csv_duplas("numero,competidor_1\n1,Pedro\n")
    assert any("competidor_2" in e for e in exc.value.erros)


def test_rejeita_numero_ausente_e_duplicado_e_competidor() -> None:
    csv = """numero,competidor_1,competidor_2
,Pedro,Joao
15,Carlos,Marcos
15,Ana,Bruno
31,Lucas,
"""
    with pytest.raises(CsvValidationError) as exc:
        parse_csv_duplas(csv)
    erros = exc.value.erros
    assert "Linha 2: numero ausente" in erros
    assert "Linha 4: numero 15 duplicado" in erros
    assert "Linha 5: competidor_2 ausente" in erros


def test_nao_importa_parcialmente_quando_ha_erro() -> None:
    csv = """numero,competidor_1,competidor_2
1,Pedro,Joao
2,,Marcos
"""
    with pytest.raises(CsvValidationError):
        parse_csv_duplas(csv)
