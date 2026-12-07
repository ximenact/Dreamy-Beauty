
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.repositories import servicio_repository


def _es_admin(usuario):
    if usuario.rol != "administrador":
        raise HTTPException(
            status_code=403,
            detail="No tienes permisos para administrar servicios.",
        )


def listar_publicos(db: Session):
    return servicio_repository.listar_activos(db)


def listar_admin(db: Session, usuario):
    _es_admin(usuario)
    return servicio_repository.listar_todos(db)


def crear(db: Session, usuario, datos):
    _es_admin(usuario)

    try:
        return servicio_repository.crear(db, datos.model_dump())
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="No fue posible crear el servicio.",
        )


def actualizar(db: Session, usuario, servicio_id: int, datos):
    _es_admin(usuario)

    registro = servicio_repository.obtener(db, servicio_id)

    if not registro:
        raise HTTPException(
            status_code=404,
            detail="Servicio no encontrado.",
        )

    cambios = datos.model_dump(exclude_unset=True)

    if not cambios:
        raise HTTPException(
            status_code=400,
            detail="Debes enviar datos para actualizar.",
        )

    try:
        return servicio_repository.actualizar(db, registro, cambios)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="No fue posible actualizar el servicio.",
        )


def solicitar(db: Session, usuario, datos):
    if usuario.rol != "cliente":
        raise HTTPException(
            status_code=403,
            detail="Solo los clientes pueden solicitar servicios.",
        )

    servicio = servicio_repository.obtener(db, datos.servicio_id)

    if not servicio or not servicio.activo:
        raise HTTPException(
            status_code=404,
            detail="El servicio no está disponible.",
        )

    try:
        return servicio_repository.crear_solicitud(
            db,
            {
                **datos.model_dump(),
                "usuario_id": usuario.id,
                "estado": "pendiente",
            },
        )
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="No fue posible registrar la solicitud.",
        )


def listar_solicitudes(db: Session, usuario):
    _es_admin(usuario)
    return servicio_repository.listar_solicitudes(db)


def listar_mis_solicitudes(db: Session, usuario):
    if usuario.rol != "cliente":
        raise HTTPException(
            status_code=403,
            detail="Solo los clientes pueden consultar sus solicitudes.",
        )

    return servicio_repository.listar_solicitudes_usuario(db, usuario.id)


def actualizar_estado_solicitud(
    db: Session,
    usuario,
    solicitud_id: int,
    estado: str,
):
    _es_admin(usuario)

    solicitud = servicio_repository.obtener_solicitud(db, solicitud_id)

    if not solicitud:
        raise HTTPException(
            status_code=404,
            detail="Solicitud no encontrada.",
        )

    try:
        return servicio_repository.actualizar_estado_solicitud(
            db,
            solicitud,
            estado,
        )
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="No fue posible actualizar el estado de la solicitud.",
        )
