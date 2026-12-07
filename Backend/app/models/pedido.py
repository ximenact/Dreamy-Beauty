
from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    ForeignKey,
    Numeric,
    Text
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database.conexion import Base


class Pedido(Base):
    __tablename__ = "pedidos"

    id = Column(Integer, primary_key=True, index=True)

    usuario_id = Column(
        Integer,
        ForeignKey("usuarios.id"),
        nullable=False
    )

    fecha_creacion = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    total = Column(Numeric(12, 2), nullable=False)

    # Estado de preparación y entrega del pedido.
    estado = Column(
        String(30),
        default="pendiente",
        nullable=False
    )

    # Información del pago simulado.
    metodo_pago = Column(String(30), nullable=True)

    estado_pago = Column(
        String(30),
        default="pendiente",
        nullable=False
    )

    # Datos de entrega guardados al realizar la compra.
    telefono_contacto = Column(String(10), nullable=True)
    direccion_entrega = Column(String(80), nullable=True)
    ciudad = Column(String(60), nullable=True)
    departamento = Column(String(60), nullable=True)
    costo_envio = Column(Numeric(12, 2), nullable=True)

    usuario = relationship(
        "Usuario",
        back_populates="pedidos"
    )

    detalles = relationship(
        "DetallePedido",
        back_populates="pedido",
        cascade="all, delete-orphan"
    )


class DetallePedido(Base):
    __tablename__ = "detalles_pedido"

    id = Column(Integer, primary_key=True, index=True)

    pedido_id = Column(
        Integer,
        ForeignKey("pedidos.id"),
        nullable=False
    )

    producto_id = Column(Integer, nullable=False)
    nombre_producto = Column(String(150), nullable=False)
    categoria = Column(String(80), nullable=False)
    imagen = Column(Text, nullable=True)

    precio_unitario = Column(Numeric(12, 2), nullable=False)
    cantidad = Column(Integer, nullable=False)
    subtotal = Column(Numeric(12, 2), nullable=False)

    pedido = relationship(
        "Pedido",
        back_populates="detalles"
    )
