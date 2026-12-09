
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories import pedido_repository
from app.core.permisos import verificar_permiso


ESTADOS_PEDIDO = {
    "pendiente",
    "confirmado",
    "enviado",
    "entregado",
    "cancelado"
}

METODOS_PAGO = {
    "tarjeta",
    "pse",
    "transferencia"
}

UMBRAL_ENVIO_GRATIS = Decimal("100000.00")
COSTO_ENVIO_FIJO = Decimal("10000.00")


def crear_pedido(db: Session, usuario, datos):
    if usuario.rol != "cliente":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permisos para realizar compras."
        )

    if not datos.productos:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El pedido debe contener al menos un producto."
        )

    metodo_pago = datos.metodo_pago.strip().lower()

    if metodo_pago not in METODOS_PAGO:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El método de pago seleccionado no es válido."
        )

    subtotal = Decimal("0.00")

    for producto in datos.productos:
        if producto.cantidad < 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="La cantidad de los productos debe ser válida."
            )

        subtotal += (
            Decimal(str(producto.precio_unitario))
            * producto.cantidad
        )

    costo_envio = (
        COSTO_ENVIO_FIJO
        if subtotal < UMBRAL_ENVIO_GRATIS
        else Decimal("0.00")
    )

    try:
        return pedido_repository.crear(
            db=db,
            usuario_id=usuario.id,
            productos=datos.productos,
            telefono_contacto=datos.telefono_contacto.strip(),
            direccion_entrega=datos.direccion_entrega.strip(),
            ciudad=datos.ciudad.strip(),
            departamento=datos.departamento.strip(),
            costo_envio=costo_envio,
            metodo_pago=metodo_pago
        )

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible registrar el pedido."
        )


def obtener_mis_pedidos(db: Session, usuario):
    if usuario.rol != "cliente":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Esta función está disponible únicamente para clientes."
        )

    return pedido_repository.obtener_por_usuario(
        db,
        usuario.id
    )


def obtener_todos_los_pedidos(db: Session, usuario):
    if usuario.rol not in ["administrador", "empleado"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permisos para consultar todos los pedidos."
        )

    verificar_permiso(db, usuario, "ver_pedidos")

    return pedido_repository.listar_todos(db)


def obtener_pedido(db: Session, pedido_id: int, usuario):
    pedido = pedido_repository.obtener_por_id(db, pedido_id)

    if not pedido:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pedido no encontrado."
        )

    if usuario.rol == "empleado":
        verificar_permiso(db, usuario, "ver_pedidos")

    if (
        pedido.usuario_id != usuario.id
        and usuario.rol not in ["administrador", "empleado"]
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para consultar este pedido."
        )

    return pedido


def actualizar_estado_pedido(
    db: Session,
    pedido_id: int,
    nuevo_estado: str,
    usuario
):
    if usuario.rol not in ["administrador", "empleado"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permisos para cambiar el estado de los pedidos."
        )

    verificar_permiso(db, usuario, "cambiar_estado_pedidos")

    nuevo_estado = nuevo_estado.strip().lower()

    if nuevo_estado not in ESTADOS_PEDIDO:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El estado indicado no es válido."
        )

    pedido = pedido_repository.obtener_por_id(db, pedido_id)

    if not pedido:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pedido no encontrado."
        )

    if pedido.estado == "cancelado" and nuevo_estado != "cancelado":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede cambiar el estado de un pedido cancelado."
        )

    try:
        return pedido_repository.actualizar_estado(
            db,
            pedido,
            nuevo_estado
        )

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No fue posible actualizar el estado del pedido."
        )
