
from datetime import datetime, timezone

from sqlalchemy.orm import Session, joinedload

from app.models.mensaje import Mensaje


def crear(db: Session, cliente_id: int, mensaje: str):
    nuevo_mensaje = Mensaje(
        cliente_id=cliente_id,
        mensaje=mensaje,
        estado="pendiente"
    )

    db.add(nuevo_mensaje)
    db.commit()
    db.refresh(nuevo_mensaje)

    return obtener_por_id(db, nuevo_mensaje.id)


def obtener_por_id(db: Session, mensaje_id: int):
    return (
        db.query(Mensaje)
        .options(joinedload(Mensaje.cliente))
        .filter(Mensaje.id == mensaje_id)
        .first()
    )


def listar_por_cliente(db: Session, cliente_id: int):
    return (
        db.query(Mensaje)
        .filter(Mensaje.cliente_id == cliente_id)
        .order_by(Mensaje.fecha_creacion.desc())
        .all()
    )


def listar_todos(db: Session):
    return (
        db.query(Mensaje)
        .options(joinedload(Mensaje.cliente))
        .order_by(Mensaje.fecha_creacion.desc())
        .all()
    )


def responder(
    db: Session,
    mensaje: Mensaje,
    empleado_id: int,
    respuesta: str
):
    mensaje.empleado_id = empleado_id
    mensaje.respuesta = respuesta
    mensaje.estado = "respondido"
    mensaje.fecha_respuesta = datetime.now(timezone.utc)

    db.commit()
    db.refresh(mensaje)

    return obtener_por_id(db, mensaje.id)
