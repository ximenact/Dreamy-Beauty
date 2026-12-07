
from sqlalchemy import Column, Integer, String, Boolean, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database.conexion import Base


class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(35), nullable=False)
    apellido = Column(String(35), nullable=False)
    tipo_documento = Column(String(20), nullable=False)
    numero_documento = Column(String(15), unique=True, nullable=False)
    direccion = Column(String(80), nullable=False)
    telefono = Column(String(10), nullable=False)
    correo = Column(String(80), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    rol = Column(String(20), default="cliente", nullable=False)
    activo = Column(Boolean, default=True, nullable=False)

    fecha_creacion = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    pedidos = relationship(
        "Pedido",
        back_populates="usuario"
    )

    conversaciones = relationship(
        "Conversacion",
        foreign_keys="Conversacion.cliente_id",
        back_populates="cliente"
    )

    conversaciones_atendidas = relationship(
        "Conversacion",
        foreign_keys="Conversacion.empleado_id",
        back_populates="empleado"
    )
