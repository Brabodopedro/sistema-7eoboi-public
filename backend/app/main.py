from fastapi import Depends, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.errors import CsvValidationError, DomainError
from app.version import __version__
from app.deps import require_admin
from app.routers import auth, configuracoes, duplas, health, provas

app = FastAPI(title="7eoboi", version=__version__)

origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(CsvValidationError)
def csv_handler(_: Request, exc: CsvValidationError) -> JSONResponse:
    return JSONResponse(status_code=exc.status_code, content={"erros": exc.erros})


@app.exception_handler(DomainError)
def domain_handler(_: Request, exc: DomainError) -> JSONResponse:
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.message})


app.include_router(health.router, prefix="/api")
app.include_router(auth.router, prefix="/api")
app.include_router(provas.router, prefix="/api", dependencies=[Depends(require_admin)])
app.include_router(duplas.router, prefix="/api", dependencies=[Depends(require_admin)])
app.include_router(configuracoes.router, prefix="/api", dependencies=[Depends(require_admin)])
