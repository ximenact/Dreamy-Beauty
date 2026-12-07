
from decimal import Decimal

from sqlalchemy.orm import Session, joinedload, selectinload

from app.models.pedido import Pedido, DetallePedido


def crear(
    db: Session,
    usuario_id: int,
    productos: list,
    telefono_contacto: str,
    direccion_entrega: str,
    ciudad: str,
    departamento: str,
    costo_envio: Decimal,
    metodo_pago: str
):
    detalles = []
    subtotal = Decimal("0.00")

    for producto in productos:
        precio = Decimal(str(producto.precio_unitario))
        cantidad = producto.cantidad
        subtotal_producto = precio * cantidad

        subtotal += subtotal_producto

        detalle = DetallePedido(
            producto_id=producto.producto_id,
            nombre_producto=producto.nombre_producto,
            categoria=producto.categoria,
            imagen=producto.imagen,
            precio_unitario=precio,
            cantidad=cantidad,
            subtotal=subtotal_producto
        )

        detalles.append(detalle)

    total = subtotal + costo_envio

    pedido = Pedido(
        usuario_id=usuario_id,
        total=total,
        estado="pendiente",
        metodo_pago=metodo_pago,
        estado_pago="aprobado",
        telefono_contacto=telefono_contacto,
        direccion_entrega=direccion_entrega,
        ciudad=ciudad,
        departamento=departamento,
        costo_envio=costo_envio,
        detalles=detalles
    )

    try:
        db.add(pedido)
        db.commit()
        db.refresh(pedido)
        return obtener_por_id(db, pedido.id)
    except Exception:
        db.rollback()
        raise


def obtener_por_usuario(db: Session, usuario_id: int):
    return (
        db.query(Pedido)
        .options(
            joinedload(Pedido.usuario),
            selectinload(Pedido.detalles)
        )
        .filter(Pedido.usuario_id == usuario_id)
        .order_by(Pedido.fecha_creacion.desc())
        .all()
    )


def obtener_por_id(db: Session, pedido_id: int):
    return (
        db.query(Pedido)
        .options(
            joinedload(Pedido.usuario),
            selectinload(Pedido.detalles)
        )
        .filter(Pedido.id == pedido_id)
        .first()
    )


def listar_todos(db: Session):
    return (
        db.query(Pedido)
        .options(
            joinedload(Pedido.usuario),
            selectinload(Pedido.detalles)
        )
        .order_by(Pedido.fecha_creacion.desc())
        .all()
    )


def actualizar_estado(db: Session, pedido, nuevo_estado: str):
    try:
        pedido.estado = nuevo_estado
        db.commit()
        db.refresh(pedido)
        return obtener_por_id(db, pedido.id)
    except Exception:
        db.rollback()
        raise
