
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.conexion import obtener_db
from app.core.seguridad import obtener_usuario_actual
from app.schemas.empleado_schema import (
    UsuarioAdminCrear,
    UsuarioAdminRespuesta,
    PermisosActualizar,
    PermisosRespuesta
)
from app.services import empleado_service


router = APIRouter(
    prefix="/admin/usuarios",
    tags=["Administración de usuarios"]
)


@router.post("/", response_model=UsuarioAdminRespuesta, status_code=201)
def crear_usuario(
    datos: UsuarioAdminCrear,
    db: Session = Depends(obtener_db),
    administrador=Depends(obtener_usuario_actual)
):
    return empleado_service.crear_usuario_admin(
        db, datos, administrador
    )


@router.get("/{usuario_id}/permisos", response_model=PermisosRespuesta)
def consultar_permisos(
    usuario_id: int,
    db: Session = Depends(obtener_db),
    administrador=Depends(obtener_usuario_actual)
):
    return empleado_service.obtener_permisos_usuario(
        db, usuario_id, administrador
    )


@router.put("/{usuario_id}/permisos", response_model=PermisosRespuesta)
def modificar_permisos(
    usuario_id: int,
    datos: PermisosActualizar,
    db: Session = Depends(obtener_db),
    administrador=Depends(obtener_usuario_actual)
):
    return empleado_service.actualizar_permisos_usuario(
        db,
        usuario_id,
        datos.permisos_denegados,
        administrador
    )
