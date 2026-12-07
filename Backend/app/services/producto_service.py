
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories import producto_repository


def verificar_administrador(usuario):
    if usuario.rol != "administrador":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permisos para administrar productos."
        )


def crear_producto(db: Session, usuario, datos):
    verificar_administrador(usuario)

    try:
        return producto_repository.crear(
            db,
            datos.model_dump()
        )
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible registrar el producto."
        )


def listar_productos(db: Session):
    return producto_repository.listar_activos(db)


def listar_productos_admin(db: Session, usuario):
    verificar_administrador(usuario)
    return producto_repository.listar_todos(db)


def obtener_producto(db: Session, producto_id: int):
    producto = producto_repository.obtener_por_id(db, producto_id)

    if not producto or not producto.activo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Producto no encontrado."
        )

    return producto


def actualizar_producto(db: Session, usuario, producto_id: int, datos):
    verificar_administrador(usuario)

    producto = producto_repository.obtener_por_id(db, producto_id)

    if not producto:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Producto no encontrado."
        )

    cambios = datos.model_dump(exclude_unset=True)

    if not cambios:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Debes enviar al menos un dato para actualizar."
        )

    for campo in ["nombre", "categoria", "precio", "stock"]:
        if campo in cambios and cambios[campo] is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"El campo {campo} no puede estar vacío."
            )

    try:
        return producto_repository.actualizar(
            db,
            producto,
            cambios
        )
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible actualizar el producto."
        )


def eliminar_producto(db: Session, usuario, producto_id: int):
    verificar_administrador(usuario)

    producto = producto_repository.obtener_por_id(db, producto_id)

    if not producto:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Producto no encontrado."
        )

    try:
        producto_repository.eliminar(db, producto)
        return {"mensaje": "Producto eliminado correctamente."}
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible eliminar el producto."
        )
