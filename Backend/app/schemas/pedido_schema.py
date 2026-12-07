
from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field, ConfigDict


class ProductoPedido(BaseModel):
    producto_id: int
    nombre_producto: str = Field(min_length=1, max_length=150)
    categoria: str = Field(min_length=1, max_length=80)
    imagen: str | None = None
    precio_unitario: Decimal = Field(gt=0)
    cantidad: int = Field(gt=0)


class PedidoCrear(BaseModel):
    productos: list[ProductoPedido] = Field(min_length=1)

    telefono_contacto: str = Field(min_length=7, max_length=10)
    direccion_entrega: str = Field(min_length=5, max_length=80)
    ciudad: str = Field(min_length=2, max_length=60)
    departamento: str = Field(min_length=2, max_length=60)

    metodo_pago: Literal[
        "tarjeta",
        "pse",
        "transferencia"
    ]


class DetallePedidoRespuesta(BaseModel):
    id: int
    producto_id: int
    nombre_producto: str
    categoria: str
    imagen: str | None
    precio_unitario: Decimal
    cantidad: int
    subtotal: Decimal

    model_config = ConfigDict(from_attributes=True)


class ClientePedidoRespuesta(BaseModel):
    id: int
    nombre: str
    apellido: str
    tipo_documento: str
    numero_documento: str
    direccion: str
    telefono: str
    correo: str

    model_config = ConfigDict(from_attributes=True)


class PedidoRespuesta(BaseModel):
    id: int
    usuario_id: int
    fecha_creacion: datetime
    total: Decimal
    estado: str
    estado_pago: str
    metodo_pago: str | None = None

    detalles: list[DetallePedidoRespuesta]
    usuario: ClientePedidoRespuesta | None = None

    telefono_contacto: str | None = None
    direccion_entrega: str | None = None
    ciudad: str | None = None
    departamento: str | None = None
    costo_envio: Decimal | None = None

    model_config = ConfigDict(from_attributes=True)


class PedidoEstadoActualizar(BaseModel):
    estado: str = Field(min_length=1, max_length=30)
