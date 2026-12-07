
from sqlalchemy.orm import Session

from app.models.usuario import Usuario


def obtener_por_correo(db: Session, correo: str):
    return db.query(Usuario).filter(
        Usuario.correo == correo
    ).first()


def obtener_por_documento(db: Session, numero_documento: str):
    return db.query(Usuario).filter(
        Usuario.numero_documento == numero_documento
    ).first()


def obtener_por_id(db: Session, usuario_id: int):
    return db.query(Usuario).filter(
        Usuario.id == usuario_id
    ).first()


def listar_todos(db: Session):
    return (
        db.query(Usuario)
        .order_by(Usuario.fecha_creacion.desc())
        .all()
    )


def crear(db: Session, datos: dict):
    nuevo_usuario = Usuario(**datos)

    db.add(nuevo_usuario)
    db.commit()
    db.refresh(nuevo_usuario)

    return nuevo_usuario


def actualizar(db: Session, usuario: Usuario, datos: dict):
    for campo, valor in datos.items():
        setattr(usuario, campo, valor)

    db.commit()
    db.refresh(usuario)

    return usuario


def eliminar(db: Session, usuario: Usuario):
    db.delete(usuario)
    db.commit()
