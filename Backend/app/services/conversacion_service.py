
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories import conversacion_repository
from app.core.permisos import verificar_permiso


def crear_conversacion(db: Session, usuario):
    if usuario.rol != "cliente":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo los clientes pueden iniciar conversaciones."
        )

    return conversacion_repository.crear(db, usuario.id)


def obtener_mis_conversaciones(db: Session, usuario):
    if usuario.rol != "cliente":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para consultar estas conversaciones."
        )

    return conversacion_repository.obtener_por_cliente(
        db,
        usuario.id
    )


def obtener_conversaciones_empleado(db: Session, usuario):
    if usuario.rol not in ["empleado", "administrador"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para consultar las conversaciones."
        )

    verificar_permiso(db, usuario, "ver_conversaciones")

    return conversacion_repository.listar_todas(db)


def obtener_conversacion(db: Session, conversacion_id: int, usuario):
    conversacion = conversacion_repository.obtener_por_id(
        db,
        conversacion_id
    )

    if not conversacion:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversación no encontrada."
        )

    if usuario.rol == "cliente":
        if conversacion.cliente_id != usuario.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No puedes consultar esta conversación."
            )

    elif usuario.rol == "empleado":
        verificar_permiso(db, usuario, "ver_conversaciones")

    elif usuario.rol != "administrador":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para consultar esta conversación."
        )

    return conversacion


def enviar_mensaje(
    db: Session,
    conversacion_id: int,
    contenido: str,
    usuario
):
    if usuario.rol == "empleado":
        verificar_permiso(db, usuario, "responder_conversaciones")

    conversacion = obtener_conversacion(
        db,
        conversacion_id,
        usuario
    )

    if conversacion.estado == "cerrada":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Esta conversación está cerrada."
        )

    if usuario.rol == "empleado":
        if conversacion.empleado_id is None:
            conversacion.empleado_id = usuario.id

        elif conversacion.empleado_id != usuario.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Esta conversación está asignada a otro empleado."
            )

    conversacion_repository.agregar_mensaje(
        db,
        conversacion,
        usuario.id,
        contenido
    )

    return conversacion_repository.obtener_por_id(
        db,
        conversacion_id
    )
