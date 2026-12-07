
from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.repositories import usuario_repository


ROLES_PERMITIDOS = {
    "administrador",
    "empleado",
    "cliente"
}


def verificar_administrador(usuario):
    if usuario.rol != "administrador":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permisos para administrar usuarios."
        )


def listar_usuarios(db: Session, administrador):
    verificar_administrador(administrador)
    return usuario_repository.listar_todos(db)


def editar_usuario(db: Session, usuario_id: int, datos, administrador):
    verificar_administrador(administrador)

    usuario = usuario_repository.obtener_por_id(db, usuario_id)

    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado."
        )

    correo = str(datos.correo).lower().strip()
    documento = datos.numero_documento.strip()

    otro_correo = usuario_repository.obtener_por_correo(db, correo)
    if otro_correo and otro_correo.id != usuario.id:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ese correo ya está registrado por otro usuario."
        )

    otro_documento = usuario_repository.obtener_por_documento(
        db, documento
    )
    if otro_documento and otro_documento.id != usuario.id:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ese documento ya está registrado por otro usuario."
        )

    nuevos_datos = {
        "nombre": datos.nombre.strip(),
        "apellido": datos.apellido.strip(),
        "tipo_documento": datos.tipo_documento.strip(),
        "numero_documento": documento,
        "direccion": datos.direccion.strip(),
        "telefono": datos.telefono.strip(),
        "correo": correo
    }

    try:
        return usuario_repository.actualizar(
            db,
            usuario,
            nuevos_datos
        )
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="No fue posible actualizar los datos del usuario."
        )


def cambiar_rol(db: Session, usuario_id: int, nuevo_rol: str, administrador):
    verificar_administrador(administrador)

    nuevo_rol = nuevo_rol.strip().lower()

    if nuevo_rol not in ROLES_PERMITIDOS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El rol indicado no es válido."
        )

    usuario = usuario_repository.obtener_por_id(db, usuario_id)

    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado."
        )

    if usuario.id == administrador.id and nuevo_rol != "administrador":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes quitarte tu propio rol de administrador."
        )

    return usuario_repository.actualizar(
        db,
        usuario,
        {"rol": nuevo_rol}
    )


def cambiar_estado(db: Session, usuario_id: int, activo: bool, administrador):
    verificar_administrador(administrador)

    usuario = usuario_repository.obtener_por_id(db, usuario_id)

    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado."
        )

    if usuario.id == administrador.id and not activo:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes desactivar tu propia cuenta."
        )

    return usuario_repository.actualizar(
        db,
        usuario,
        {"activo": activo}
    )


def eliminar_usuario(db: Session, usuario_id: int, administrador):
    verificar_administrador(administrador)

    usuario = usuario_repository.obtener_por_id(db, usuario_id)

    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado."
        )

    if usuario.id == administrador.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes eliminar tu propia cuenta."
        )

    # No eliminar usuarios que tengan pedidos registrados.
    if usuario.pedidos:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Este usuario tiene pedidos registrados. Desactiva su cuenta en lugar de eliminarla."
        )

    usuario_repository.eliminar(db, usuario)

    return {
        "mensaje": "Usuario eliminado correctamente."
    }
