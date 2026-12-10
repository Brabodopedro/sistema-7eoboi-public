import csv
import io
import re

from app.errors import CsvValidationError

CABECALHOS_OBRIGATORIOS = ("numero", "competidor_1", "competidor_2")
CABECALHOS_OPCIONAIS = ("cavalo_1", "cavalo_2")


def _norm(value: str | None) -> str:
    return (value or "").strip()


def _linha_vazia(row: dict[str, str]) -> bool:
    return all(not _norm(v) for v in row.values())


def parse_csv_duplas(conteudo: str) -> list[dict]:
    if not conteudo or not conteudo.strip():
        raise CsvValidationError(["Arquivo CSV vazio"])

    stream = io.StringIO(conteudo.lstrip("\ufeff"))
    try:
        reader = csv.DictReader(stream)
    except csv.Error as exc:
        raise CsvValidationError([f"CSV inválido: {exc}"]) from exc

    if not reader.fieldnames:
        raise CsvValidationError(["Cabeçalho ausente"])

    header_map = {_norm(h).lower(): h for h in reader.fieldnames if h}

    faltando = [c for c in CABECALHOS_OBRIGATORIOS if c not in header_map]
    if faltando:
        raise CsvValidationError(
            [f"Cabeçalho obrigatório ausente: {', '.join(faltando)}"]
        )

    erros: list[str] = []
    duplas: list[dict] = []
    numeros_vistos: dict[int, int] = {}

    for index, raw in enumerate(reader, start=2):
        row = {(_norm(k).lower()): _norm(v) for k, v in raw.items() if k is not None}
        if _linha_vazia(row):
            continue

        numero_raw = row.get("numero", "")
        competidor_1 = row.get("competidor_1", "")
        competidor_2 = row.get("competidor_2", "")
        cavalo_1 = row.get("cavalo_1", "") or None
        cavalo_2 = row.get("cavalo_2", "") or None

        numero: int | None = None
        if not numero_raw:
            erros.append(f"Linha {index}: numero ausente")
        elif not re.fullmatch(r"\d+", numero_raw):
            erros.append(f"Linha {index}: numero inválido")
        else:
            numero = int(numero_raw)
            if numero in numeros_vistos:
                erros.append(f"Linha {index}: numero {numero} duplicado")
            else:
                numeros_vistos[numero] = index

        if not competidor_1:
            erros.append(f"Linha {index}: competidor_1 ausente")
        if not competidor_2:
            erros.append(f"Linha {index}: competidor_2 ausente")

        if numero is not None and competidor_1 and competidor_2:
            duplas.append(
                {
                    "numero": numero,
                    "competidor_1": competidor_1,
                    "competidor_2": competidor_2,
                    "cavalo_1": cavalo_1,
                    "cavalo_2": cavalo_2,
                }
            )

    if not duplas and not erros:
        erros.append("Nenhuma dupla encontrada no CSV")

    if erros:
        raise CsvValidationError(erros)

    duplas.sort(key=lambda d: d["numero"])
    for ordem, dupla in enumerate(duplas, start=1):
        dupla["ordem"] = ordem
    return duplas
