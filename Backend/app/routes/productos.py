
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.conexion import obtener_db
from app.core.seguridad import obtener_usuario_actual

from app.schemas.producto_schema import (
    ProductoCrear,
    ProductoActualizar,
    ProductoRespuesta
)

from app.services import producto_service


router = APIRouter(
    prefix="/productos",
    tags=["Productos"]
)


@router.get(
    "/",
    response_model=list[ProductoRespuesta]
)
def consultar_productos(
    db: Session = Depends(obtener_db)
):
    return producto_service.listar_productos(db)


@router.get(
    "/admin/todos",
    response_model=list[ProductoRespuesta]
)
def consultar_todos_los_productos(
    usuario=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db)
):
    return producto_service.listar_productos_admin(
        db,
        usuario
    )


@router.post(
    "/",
    response_model=ProductoRespuesta,
    status_code=status.HTTP_201_CREATED
)
def crear_producto(
    datos: ProductoCrear,
    usuario=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db)
):
    return producto_service.crear_producto(
        db,
        usuario,
        datos
    )


@router.get(
    "/{producto_id}",
    response_model=ProductoRespuesta
)
def consultar_producto(
    producto_id: int,
    db: Session = Depends(obtener_db)
):
    return producto_service.obtener_producto(
        db,
        producto_id
    )


@router.put(
    "/{producto_id}",
    response_model=ProductoRespuesta
)
def actualizar_producto(
    producto_id: int,
    datos: ProductoActualizar,
    usuario=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db)
):
    return producto_service.actualizar_producto(
        db,
        usuario,
        producto_id,
        datos
    )


@router.delete("/{producto_id}")
def eliminar_producto(
    producto_id: int,
    usuario=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db)
):
    return producto_service.eliminar_producto(
        db,
        usuario,
        producto_id
    )
