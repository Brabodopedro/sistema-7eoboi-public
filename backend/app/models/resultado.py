import enum
import uuid
from datetime import datetime

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Enum,
    ForeignKey,
    Integer,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class ResultadoTipo(str, enum.Enum):
    NORMAL = "NORMAL"
    SAT = "SAT"


class Resultado(Base):
    __tablename__ = "resultados"
    __table_args__ = (
        UniqueConstraint("dupla_id", name="uq_resultados_dupla_id"),
        CheckConstraint(
            "tipo IN ('NORMAL', 'SAT')",
            name="ck_resultados_tipo",
        ),
        CheckConstraint(
            """
            (tipo <> 'SAT') OR (
                quantidade_boies IS NULL
                AND primeiro_boi IS NULL
                AND ultimo_boi IS NULL
                AND tempo_final_ms IS NULL
            )
            """,
            name="ck_resultados_sat_nulos",
        ),
        CheckConstraint(
            "quantidade_boies IS NULL OR (quantidade_boies >= 0 AND quantidade_boies <= 10)",
            name="ck_resultados_quantidade_max_10",
        ),
        CheckConstraint(
            "primeiro_boi IS NULL OR (primeiro_boi >= 0 AND primeiro_boi <= 9)",
            name="ck_resultados_primeiro_boi_range",
        ),
        CheckConstraint(
            "ultimo_boi IS NULL OR (ultimo_boi >= 0 AND ultimo_boi <= 9)",
            name="ck_resultados_ultimo_boi_range",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    prova_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("provas.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    dupla_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("duplas.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
    )
    tipo: Mapped[ResultadoTipo] = mapped_column(
        Enum(ResultadoTipo, name="resultado_tipo", native_enum=False, length=20),
        nullable=False,
    )
    quantidade_boies: Mapped[int | None] = mapped_column(Integer, nullable=True)
    primeiro_boi: Mapped[int | None] = mapped_column(Integer, nullable=True)
    ultimo_boi: Mapped[int | None] = mapped_column(Integer, nullable=True)
    tempo_final_ms: Mapped[int | None] = mapped_column(Integer, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    prova = relationship("Prova", back_populates="resultados")
    dupla = relationship("Dupla", back_populates="resultado")
