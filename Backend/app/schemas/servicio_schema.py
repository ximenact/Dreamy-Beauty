
from datetime import date, datetime
from decimal import Decimal
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
)


class ServicioBase(BaseModel):
    nombre: str = Field(min_length=3, max_length=80)
    descripcion: str = Field(min_length=10, max_length=500)
    caracteristicas: str | None = Field(default=None, max_length=1500)
    precio: Decimal = Field(gt=0)
    duracion: str | None = Field(default=None, max_length=50)
    modalidad: str = Field(default="virtual", max_length=30)
    imagen: str | None = Field(default=None, max_length=500)
    condiciones: str | None = Field(default=None, max_length=500)


class ServicioCrear(ServicioBase):
    pass


class ServicioActualizar(BaseModel):
    nombre: str | None = Field(default=None, min_length=3, max_length=80)
    descripcion: str | None = Field(default=None, min_length=10, max_length=500)
    caracteristicas: str | None = Field(default=None, max_length=1500)
    precio: Decimal | None = Field(default=None, gt=0)
    duracion: str | None = Field(default=None, max_length=50)
    modalidad: str | None = Field(default=None, max_length=30)
    imagen: str | None = Field(default=None, max_length=500)
    condiciones: str | None = Field(default=None, max_length=500)
    activo: bool | None = None


class ServicioRespuesta(ServicioBase):
    id: int
    activo: bool
    fecha_creacion: datetime

    model_config = ConfigDict(from_attributes=True)


class SolicitudServicioCrear(BaseModel):
    servicio_id: int = Field(gt=0)
    fecha_preferida: str = Field(min_length=10, max_length=30)
    horario_preferido: str = Field(min_length=1, max_length=30)
    mensaje: str | None = Field(default=None, max_length=500)

    @field_validator("fecha_preferida")
    @classmethod
    def validar_fecha(cls, valor):
        valor = valor.strip()

        if not valor:
            raise ValueError("La fecha es obligatoria.")

        try:
            date.fromisoformat(valor)
        except ValueError:
            raise ValueError("La fecha debe tener un formato válido.")

        if date.fromisoformat(valor) < date.today():
            raise ValueError("La fecha no puede ser anterior a hoy.")

        return valor

    @field_validator("horario_preferido")
    @classmethod
    def validar_horario(cls, valor):
        valor = valor.strip()

        if not valor:
            raise ValueError("El horario es obligatorio.")

        return valor

    @field_validator("mensaje")
    @classmethod
    def limpiar_mensaje(cls, valor):
        if valor is None:
            return None

        valor = valor.strip()
        return valor or None


class SolicitudServicioEstadoActualizar(BaseModel):
    estado: Literal[
        "pendiente",
        "confirmado",
        "completado",
        "cancelado",
    ]


class UsuarioSolicitudResumen(BaseModel):
    nombre: str | None = None
    apellido: str | None = None
    correo: str | None = None
    telefono: str | None = None

    model_config = ConfigDict(from_attributes=True)


class SolicitudServicioRespuesta(BaseModel):
    id: int
    servicio_id: int
    usuario_id: int
    fecha_preferida: str | None = None
    horario_preferido: str | None = None
    mensaje: str | None = None
    estado: str
    fecha_creacion: datetime
    servicio: ServicioRespuesta
    usuario: UsuarioSolicitudResumen | None = None

    model_config = ConfigDict(from_attributes=True)
