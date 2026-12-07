
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.conexion import obtener_db
from app.core.seguridad import obtener_usuario_actual
from app.schemas.usuario_schema import (
    UsuarioRespuesta,
    UsuarioAdminActualizar,
    UsuarioRolActualizar,
    UsuarioEstadoActualizar
)
from app.services import usuario_admin_service


router = APIRouter(
    prefix="/usuarios",
    tags=["Administración de usuarios"]
)


@router.get(
    "/",
    response_model=list[UsuarioRespuesta]
)
def listar_usuarios(
    administrador=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db)
):
    return usuario_admin_service.listar_usuarios(
        db,
        administrador
    )


@router.put(
    "/{usuario_id}",
    response_model=UsuarioRespuesta
)
def editar_usuario(
    usuario_id: int,
    datos: UsuarioAdminActualizar,
    administrador=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db)
):
    return usuario_admin_service.editar_usuario(
        db,
        usuario_id,
        datos,
        administrador
    )


@router.patch(
    "/{usuario_id}/rol",
    response_model=UsuarioRespuesta
)
def cambiar_rol(
    usuario_id: int,
    datos: UsuarioRolActualizar,
    administrador=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db)
):
    return usuario_admin_service.cambiar_rol(
        db,
        usuario_id,
        datos.rol,
        administrador
    )


@router.patch(
    "/{usuario_id}/estado",
    response_model=UsuarioRespuesta
)
def cambiar_estado(
    usuario_id: int,
    datos: UsuarioEstadoActualizar,
    administrador=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db)
):
    return usuario_admin_service.cambiar_estado(
        db,
        usuario_id,
        datos.activo,
        administrador
    )


@router.delete(
    "/{usuario_id}",
    status_code=status.HTTP_200_OK
)
def eliminar_usuario(
    usuario_id: int,
    administrador=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db)
):
    return usuario_admin_service.eliminar_usuario(
        db,
        usuario_id,
        administrador
    )
