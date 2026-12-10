import uuid
from datetime import datetime

from sqlalchemy import DateTime, Integer, String, func, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base

SINGLETON_ID = uuid.UUID("00000000-0000-0000-0000-000000000001")


class Configuracao(Base):
    __tablename__ = "configuracoes"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=SINGLETON_ID
    )
    iniciar_key: Mapped[str] = mapped_column(
        String(40), nullable=False, server_default=text("'F7'")
    )
    iniciar_code: Mapped[str] = mapped_column(
        String(40), nullable=False, server_default=text("'F7'")
    )
    boi_passou_key: Mapped[str] = mapped_column(
        String(40), nullable=False, server_default=text("'F8'")
    )
    boi_passou_code: Mapped[str] = mapped_column(
        String(40), nullable=False, server_default=text("'F8'")
    )
    sat_key: Mapped[str] = mapped_column(
        String(40), nullable=False, server_default=text("'F9'")
    )
    sat_code: Mapped[str] = mapped_column(
        String(40), nullable=False, server_default=text("'F9'")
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
