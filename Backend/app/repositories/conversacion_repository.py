
from datetime import datetime, timezone

from sqlalchemy.orm import Session, joinedload, selectinload

from app.models.conversacion import Conversacion
from app.models.mensaje import Mensaje


def crear(db: Session, cliente_id: int):
    conversacion = Conversacion(
        cliente_id=cliente_id,
        estado="abierta"
    )

    db.add(conversacion)
    db.commit()
    db.refresh(conversacion)

    return obtener_por_id(db, conversacion.id)


def obtener_por_id(db: Session, conversacion_id: int):
    return (
        db.query(Conversacion)
        .options(
            joinedload(Conversacion.cliente),
            selectinload(Conversacion.mensajes)
            .joinedload(Mensaje.remitente)
        )
        .filter(Conversacion.id == conversacion_id)
        .first()
    )


def obtener_por_cliente(db: Session, cliente_id: int):
    return (
        db.query(Conversacion)
        .options(
            joinedload(Conversacion.cliente),
            selectinload(Conversacion.mensajes)
            .joinedload(Mensaje.remitente)
        )
        .filter(Conversacion.cliente_id == cliente_id)
        .order_by(Conversacion.fecha_actualizacion.desc())
        .all()
    )


def listar_todas(db: Session):
    return (
        db.query(Conversacion)
        .options(
            joinedload(Conversacion.cliente),
            selectinload(Conversacion.mensajes)
            .joinedload(Mensaje.remitente)
        )
        .order_by(Conversacion.fecha_actualizacion.desc())
        .all()
    )


def agregar_mensaje(
    db: Session,
    conversacion: Conversacion,
    remitente_id: int,
    contenido: str
):
    mensaje = Mensaje(
        conversacion_id=conversacion.id,
        remitente_id=remitente_id,
        contenido=contenido
    )

    conversacion.fecha_actualizacion = datetime.now(timezone.utc)

    db.add(mensaje)
    db.commit()

    return obtener_por_id(db, conversacion.id)
