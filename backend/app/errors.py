class DomainError(Exception):
    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class CsvValidationError(DomainError):
    def __init__(self, erros: list[str]):
        super().__init__("CSV inválido", status_code=400)
        self.erros = erros
