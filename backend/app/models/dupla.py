import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, UniqueConstraint, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Dupla(Base):
    __tablename__ = "duplas"
    __table_args__ = (
        UniqueConstraint("prova_id", "numero", name="uq_duplas_prova_numero"),
        UniqueConstraint("prova_id", "ordem", name="uq_duplas_prova_ordem"),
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
    numero: Mapped[int] = mapped_column(Integer, nullable=False)
    ordem: Mapped[int] = mapped_column(Integer, nullable=False)
    competidor_1: Mapped[str] = mapped_column(String(200), nullable=False)
    competidor_2: Mapped[str] = mapped_column(String(200), nullable=False)
    cavalo_1: Mapped[str | None] = mapped_column(String(200), nullable=True)
    cavalo_2: Mapped[str | None] = mapped_column(String(200), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    prova = relationship("Prova", back_populates="duplas")
    resultado = relationship(
        "Resultado",
        back_populates="dupla",
        uselist=False,
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
