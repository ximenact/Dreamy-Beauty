
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field, ConfigDict


class ProductoCrear(BaseModel):
    nombre: str = Field(min_length=1, max_length=50)
    categoria: str = Field(min_length=1, max_length=30)
    precio: Decimal = Field(gt=0)
    imagen: str | None = Field(default=None, max_length=500)
    descripcion: str | None = Field(default=None, max_length=250)
    stock: int = Field(default=0, ge=0)


class ProductoActualizar(BaseModel):
    nombre: str | None = Field(default=None, min_length=1, max_length=50)
    categoria: str | None = Field(default=None, min_length=1, max_length=30)
    precio: Decimal | None = Field(default=None, gt=0)
    imagen: str | None = Field(default=None, max_length=500)
    descripcion: str | None = Field(default=None, max_length=250)
    stock: int | None = Field(default=None, ge=0)
    activo: bool | None = None


class ProductoRespuesta(BaseModel):
    id: int
    nombre: str
    categoria: str
    precio: Decimal
    imagen: str | None
    descripcion: str | None
    stock: int
    activo: bool
    fecha_creacion: datetime

    model_config = ConfigDict(from_attributes=True)
