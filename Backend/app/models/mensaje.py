
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    ForeignKey
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database.conexion import Base


class Mensaje(Base):
    __tablename__ = "mensajes"

    id = Column(Integer, primary_key=True, index=True)

    conversacion_id = Column(
        Integer,
        ForeignKey("conversaciones.id"),
        nullable=False
    )

    remitente_id = Column(
        Integer,
        ForeignKey("usuarios.id"),
        nullable=False
    )

    contenido = Column(Text, nullable=False)

    fecha_creacion = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    conversacion = relationship(
        "Conversacion",
        back_populates="mensajes"
    )

    remitente = relationship(
        "Usuario"
    )
