import enum
import uuid
from datetime import date, datetime

from sqlalchemy import CheckConstraint, Date, DateTime, Enum, Index, Integer, String, func, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class ProvaStatus(str, enum.Enum):
    CADASTRADA = "CADASTRADA"
    EM_EXECUCAO = "EM_EXECUCAO"
    EM_REVISAO = "EM_REVISAO"
    FINALIZADA = "FINALIZADA"


class Prova(Base):
    __tablename__ = "provas"
    __table_args__ = (
        CheckConstraint(
            "tempo_maximo_ms > 0",
            name="ck_provas_tempo_maximo_positivo",
        ),
        CheckConstraint(
            "status IN ('CADASTRADA', 'EM_EXECUCAO', 'EM_REVISAO', 'FINALIZADA')",
            name="ck_provas_status",
        ),
        Index(
            "ux_provas_uma_ativa",
            text("(TRUE)"),
            unique=True,
            postgresql_where=text("status IN ('EM_EXECUCAO', 'EM_REVISAO')"),
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    nome: Mapped[str] = mapped_column(String(200), nullable=False)
    data: Mapped[date] = mapped_column(Date, nullable=False)
    tempo_maximo_ms: Mapped[int] = mapped_column(
        Integer, nullable=False, server_default=text("60000")
    )
    status: Mapped[ProvaStatus] = mapped_column(
        Enum(ProvaStatus, name="prova_status", native_enum=False, length=20),
        nullable=False,
        server_default=text("'CADASTRADA'"),
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    duplas = relationship(
        "Dupla",
        back_populates="prova",
        cascade="all, delete-orphan",
        passive_deletes=True,
        order_by="Dupla.ordem",
    )
    resultados = relationship(
        "Resultado",
        back_populates="prova",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
