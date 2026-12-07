
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.conexion import obtener_db
from app.core.seguridad import obtener_usuario_actual

from app.schemas.conversacion_schema import (
    MensajeCrear,
    ConversacionRespuesta
)

from app.services import conversacion_service


router = APIRouter(
    prefix="/conversaciones",
    tags=["Conversaciones"]
)


@router.post(
    "/",
    response_model=ConversacionRespuesta,
    status_code=status.HTTP_201_CREATED
)
def crear_conversacion(
    db: Session = Depends(obtener_db),
    usuario=Depends(obtener_usuario_actual)
):
    return conversacion_service.crear_conversacion(
        db,
        usuario
    )


@router.get(
    "/mias",
    response_model=list[ConversacionRespuesta]
)
def obtener_mis_conversaciones(
    db: Session = Depends(obtener_db),
    usuario=Depends(obtener_usuario_actual)
):
    return conversacion_service.obtener_mis_conversaciones(
        db,
        usuario
    )


@router.get(
    "/",
    response_model=list[ConversacionRespuesta]
)
def listar_conversaciones(
    db: Session = Depends(obtener_db),
    usuario=Depends(obtener_usuario_actual)
):
    return conversacion_service.obtener_conversaciones_empleado(
        db,
        usuario
    )


@router.get(
    "/{conversacion_id}",
    response_model=ConversacionRespuesta
)
def obtener_conversacion(
    conversacion_id: int,
    db: Session = Depends(obtener_db),
    usuario=Depends(obtener_usuario_actual)
):
    return conversacion_service.obtener_conversacion(
        db,
        conversacion_id,
        usuario
    )


@router.post(
    "/{conversacion_id}/mensajes",
    response_model=ConversacionRespuesta
)
def enviar_mensaje(
    conversacion_id: int,
    datos: MensajeCrear,
    db: Session = Depends(obtener_db),
    usuario=Depends(obtener_usuario_actual)
):
    return conversacion_service.enviar_mensaje(
        db,
        conversacion_id,
        datos.contenido,
        usuario
    )
