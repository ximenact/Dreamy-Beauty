
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.conexion import obtener_db
from app.core.seguridad import obtener_usuario_actual

from app.schemas.servicio_schema import (
    ServicioCrear,
    ServicioActualizar,
    ServicioRespuesta,
    SolicitudServicioCrear,
    SolicitudServicioRespuesta,
    SolicitudServicioEstadoActualizar,
)

from app.services import servicio_service


router = APIRouter(
    prefix="/servicios",
    tags=["Servicios"],
)


@router.get("/", response_model=list[ServicioRespuesta])
def consultar_servicios(
    db: Session = Depends(obtener_db),
):
    return servicio_service.listar_publicos(db)


@router.get("/admin/todos", response_model=list[ServicioRespuesta])
def consultar_todos(
    usuario=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db),
):
    return servicio_service.listar_admin(db, usuario)


@router.post(
    "/",
    response_model=ServicioRespuesta,
    status_code=status.HTTP_201_CREATED,
)
def crear_servicio(
    datos: ServicioCrear,
    usuario=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db),
):
    return servicio_service.crear(db, usuario, datos)


@router.put("/{servicio_id}", response_model=ServicioRespuesta)
def actualizar_servicio(
    servicio_id: int,
    datos: ServicioActualizar,
    usuario=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db),
):
    return servicio_service.actualizar(db, usuario, servicio_id, datos)


@router.post(
    "/solicitudes",
    response_model=SolicitudServicioRespuesta,
    status_code=status.HTTP_201_CREATED,
)
def crear_solicitud(
    datos: SolicitudServicioCrear,
    usuario=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db),
):
    return servicio_service.solicitar(db, usuario, datos)


@router.get(
    "/solicitudes/admin",
    response_model=list[SolicitudServicioRespuesta],
)
def consultar_solicitudes(
    usuario=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db),
):
    return servicio_service.listar_solicitudes(db, usuario)


@router.get(
    "/solicitudes/mias",
    response_model=list[SolicitudServicioRespuesta],
)
def consultar_mis_solicitudes(
    usuario=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db),
):
    return servicio_service.listar_mis_solicitudes(db, usuario)


@router.patch(
    "/solicitudes/{solicitud_id}/estado",
    response_model=SolicitudServicioRespuesta,
)
def cambiar_estado_solicitud(
    solicitud_id: int,
    datos: SolicitudServicioEstadoActualizar,
    usuario=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db),
):
    return servicio_service.actualizar_estado_solicitud(
        db,
        usuario,
        solicitud_id,
        datos.estado,
    )
