from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr, Field

from app.database.conexion import obtener_db
from app.schemas.usuario_schema import (
    UsuarioRegistro,
    UsuarioActualizar,
    UsuarioRespuesta,
    UsuarioLogin,
    TokenRespuesta
)
from app.services import usuario_service
from app.core.seguridad import (
    crear_token,
    obtener_usuario_actual
)

router = APIRouter(
    prefix="/auth",
    tags=["Autenticación"]
)


class SolicitudRecuperacion(BaseModel):
    correo: EmailStr


class RestablecerPassword(BaseModel):
    token: str
    nueva_password: str = Field(min_length=8, max_length=128)


@router.post(
    "/registro",
    response_model=UsuarioRespuesta,
    status_code=status.HTTP_201_CREATED
)
def registrar(
    datos: UsuarioRegistro,
    db: Session = Depends(obtener_db)
):
    return usuario_service.registrar_usuario(db, datos)


@router.post(
    "/login",
    response_model=TokenRespuesta
)
def iniciar_sesion(
    datos: UsuarioLogin,
    db: Session = Depends(obtener_db)
):
    usuario = usuario_service.autenticar_usuario(
        db,
        datos.correo,
        datos.password
    )

    token = crear_token({
        "sub": str(usuario.id),
        "rol": usuario.rol
    })

    return {
        "access_token": token,
        "token_type": "bearer",
        "usuario": usuario
    }


@router.get(
    "/perfil",
    response_model=UsuarioRespuesta
)
def consultar_perfil(
    usuario=Depends(obtener_usuario_actual)
):
    return usuario


@router.put(
    "/perfil",
    response_model=UsuarioRespuesta
)
def actualizar_perfil(
    datos: UsuarioActualizar,
    usuario=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db)
):
    return usuario_service.actualizar_perfil(
        db,
        usuario,
        datos
    )


@router.post("/recuperar-contrasena")
def solicitar_recuperacion(
    datos: SolicitudRecuperacion,
    db: Session = Depends(obtener_db)
):
    return usuario_service.solicitar_recuperacion(
        db,
        datos.correo
    )


@router.post("/restablecer-contrasena")
def restablecer_contrasena(
    datos: RestablecerPassword,
    db: Session = Depends(obtener_db)
):
    return usuario_service.restablecer_contrasena(
        db,
        datos.token,
        datos.nueva_password
    )