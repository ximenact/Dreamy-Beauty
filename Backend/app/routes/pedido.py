
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.conexion import obtener_db
from app.core.seguridad import obtener_usuario_actual
from app.schemas.pedido_schema import (
    PedidoCrear,
    PedidoRespuesta,
    PedidoEstadoActualizar
)
from app.services import pedido_service


router = APIRouter(
    prefix="/pedidos",
    tags=["Pedidos"]
)


@router.post(
    "/",
    response_model=PedidoRespuesta,
    status_code=status.HTTP_201_CREATED
)
def crear_pedido(
    datos: PedidoCrear,
    usuario=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db)
):
    return pedido_service.crear_pedido(db, usuario, datos)


@router.get(
    "/mis-pedidos",
    response_model=list[PedidoRespuesta]
)
def consultar_mis_pedidos(
    usuario=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db)
):
    return pedido_service.obtener_mis_pedidos(db, usuario)


@router.get(
    "/",
    response_model=list[PedidoRespuesta]
)
def consultar_todos_los_pedidos(
    usuario=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db)
):
    return pedido_service.obtener_todos_los_pedidos(db, usuario)


@router.get(
    "/{pedido_id}",
    response_model=PedidoRespuesta
)
def consultar_pedido(
    pedido_id: int,
    usuario=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db)
):
    return pedido_service.obtener_pedido(db, pedido_id, usuario)


@router.patch(
    "/{pedido_id}/estado",
    response_model=PedidoRespuesta
)
def actualizar_estado_pedido(
    pedido_id: int,
    datos: PedidoEstadoActualizar,
    usuario=Depends(obtener_usuario_actual),
    db: Session = Depends(obtener_db)
):
    return pedido_service.actualizar_estado_pedido(
        db,
        pedido_id,
        datos.estado,
        usuario
    )
