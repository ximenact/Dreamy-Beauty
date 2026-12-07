from sqlalchemy import (
    Column,
    Integer,
    String,
    Boolean,
    Numeric,
    Text,
    DateTime,
    ForeignKey
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database.conexion import Base


class Servicio(Base):
    __tablename__ = "servicios"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(80), nullable=False)
    descripcion = Column(String(500), nullable=False)
    caracteristicas = Column(Text, nullable=True)
    precio = Column(Numeric(12, 2), nullable=False)
    duracion = Column(String(50), nullable=True)
    modalidad = Column(String(30), nullable=False, default="virtual")
    imagen = Column(String(500), nullable=True)
    condiciones = Column(String(500), nullable=True)
    activo = Column(Boolean, nullable=False, default=True)
    fecha_creacion = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )


class SolicitudServicio(Base):
    __tablename__ = "solicitudes_servicio"

    id = Column(Integer, primary_key=True, index=True)

    servicio_id = Column(
        Integer,
        ForeignKey("servicios.id"),
        nullable=False
    )

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id"),
        nullable=False
    )

    fecha_preferida = Column(String(30), nullable=True)
    horario_preferido = Column(String(30), nullable=True)
    mensaje = Column(String(500), nullable=True)

    estado = Column(
        String(30),
        nullable=False,
        default="pendiente"
    )

    fecha_creacion = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    servicio = relationship("Servicio")
    usuario = relationship("Usuario")