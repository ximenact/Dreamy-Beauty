
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class MensajeCrear(BaseModel):
    mensaje: str = Field(
        min_length=1,
        max_length=3000
    )


class MensajeResponder(BaseModel):
    respuesta: str = Field(
        min_length=1,
        max_length=3000
    )


class MensajeRespuesta(BaseModel):
    id: int
    cliente_id: int
    empleado_id: int | None
    mensaje: str
    respuesta: str | None
    estado: str
    fecha_creacion: datetime
    fecha_respuesta: datetime | None

    model_config = ConfigDict(from_attributes=True)
