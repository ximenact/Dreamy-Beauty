from sqlalchemy.orm import Session

from app.models.producto import Producto


def crear(db: Session, datos: dict):
    producto = Producto(**datos)

    db.add(producto)
    db.commit()
    db.refresh(producto)

    return producto


def listar_activos(db: Session):
    return (
        db.query(Producto)
        .filter(Producto.activo.is_(True))
        .order_by(Producto.id.desc())
        .all()
    )


def listar_todos(db: Session):
    return (
        db.query(Producto)
        .order_by(Producto.id.desc())
        .all()
    )


def obtener_por_id(db: Session, producto_id: int):
    return (
        db.query(Producto)
        .filter(Producto.id == producto_id)
        .first()
    )


def actualizar(db: Session, producto, datos: dict):
    for campo, valor in datos.items():
        setattr(producto, campo, valor)

    db.commit()
    db.refresh(producto)

    return producto


def eliminar(db: Session, producto):
    db.delete(producto)
    db.commit()