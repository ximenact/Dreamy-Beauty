
from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    ForeignKey
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database.conexion import Base


class Conversacion(Base):
    __tablename__ = "conversaciones"

    id = Column(Integer, primary_key=True, index=True)

    cliente_id = Column(
        Integer,
        ForeignKey("usuarios.id"),
        nullable=False
    )

    empleado_id = Column(
        Integer,
        ForeignKey("usuarios.id"),
        nullable=True
    )

    estado = Column(
        String(30),
        default="abierta",
        nullable=False
    )

    fecha_creacion = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    fecha_actualizacion = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )

    cliente = relationship(
        "Usuario",
        foreign_keys=[cliente_id],
        back_populates="conversaciones"
    )

    empleado = relationship(
        "Usuario",
        foreign_keys=[empleado_id],
        back_populates="conversaciones_atendidas"
    )

    mensajes = relationship(
        "Mensaje",
        back_populates="conversacion",
        cascade="all, delete-orphan",
        order_by="Mensaje.fecha_creacion"
    )
