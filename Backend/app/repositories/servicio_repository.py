
from sqlalchemy.orm import Session, joinedload

from app.models.servicio import Servicio, SolicitudServicio


def listar_activos(db: Session):
    return (
        db.query(Servicio)
        .filter(Servicio.activo.is_(True))
        .order_by(Servicio.id)
        .all()
    )


def listar_todos(db: Session):
    return (
        db.query(Servicio)
        .order_by(Servicio.id)
        .all()
    )


def obtener(db: Session, servicio_id: int):
    return (
        db.query(Servicio)
        .filter(Servicio.id == servicio_id)
        .first()
    )


def crear(db: Session, datos: dict):
    registro = Servicio(**datos)
    db.add(registro)
    db.commit()
    db.refresh(registro)
    return registro


def actualizar(db: Session, registro, datos: dict):
    for campo, valor in datos.items():
        setattr(registro, campo, valor)

    db.commit()
    db.refresh(registro)
    return registro


def crear_solicitud(db: Session, datos: dict):
    solicitud = SolicitudServicio(**datos)
    db.add(solicitud)
    db.commit()
    db.refresh(solicitud)
    return solicitud


def obtener_solicitud(db: Session, solicitud_id: int):
    return (
        db.query(SolicitudServicio)
        .options(
            joinedload(SolicitudServicio.servicio),
            joinedload(SolicitudServicio.usuario),
        )
        .filter(SolicitudServicio.id == solicitud_id)
        .first()
    )


def listar_solicitudes(db: Session):
    return (
        db.query(SolicitudServicio)
        .options(
            joinedload(SolicitudServicio.servicio),
            joinedload(SolicitudServicio.usuario),
        )
        .order_by(SolicitudServicio.fecha_creacion.desc())
        .all()
    )


def listar_solicitudes_usuario(db: Session, usuario_id: int):
    return (
        db.query(SolicitudServicio)
        .options(
            joinedload(SolicitudServicio.servicio),
            joinedload(SolicitudServicio.usuario),
        )
        .filter(SolicitudServicio.usuario_id == usuario_id)
        .order_by(SolicitudServicio.fecha_creacion.desc())
        .all()
    )


def actualizar_estado_solicitud(db: Session, solicitud, estado: str):
    solicitud.estado = estado
    db.commit()
    db.refresh(solicitud)

    return obtener_solicitud(db, solicitud.id)
