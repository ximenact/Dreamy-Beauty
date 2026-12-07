
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class MensajeCrear(BaseModel):
    contenido: str = Field(
        min_length=1,
        max_length=3000
    )


class MensajeRemitenteRespuesta(BaseModel):
    id: int
    nombre: str
    apellido: str
    rol: str

    model_config = ConfigDict(from_attributes=True)


class MensajeRespuesta(BaseModel):
    id: int
    conversacion_id: int
    remitente_id: int
    contenido: str
    fecha_creacion: datetime
    remitente: MensajeRemitenteRespuesta

    model_config = ConfigDict(from_attributes=True)


class ClienteConversacionRespuesta(BaseModel):
    id: int
    nombre: str
    apellido: str
    correo: str
    telefono: str

    model_config = ConfigDict(from_attributes=True)


class ConversacionRespuesta(BaseModel):
    id: int
    cliente_id: int
    empleado_id: int | None
    estado: str
    fecha_creacion: datetime
    fecha_actualizacion: datetime
    cliente: ClienteConversacionRespuesta
    mensajes: list[MensajeRespuesta]

    model_config = ConfigDict(from_attributes=True)
