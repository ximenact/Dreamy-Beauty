
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy.orm import Session, joinedload, selectinload

from app.models.pedido import Pedido, DetallePedido
from app.models.producto import Producto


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
    try:
        # AGRUPAR CANTIDADES POR PRODUCTO
        # Esto evita errores si un producto aparece varias veces
        # dentro de la misma solicitud.
        cantidades = {}

        for producto in productos:
            producto_id = producto.producto_id
            cantidades[producto_id] = (
                cantidades.get(producto_id, 0)
                + producto.cantidad
            )

        # CONSULTAR Y BLOQUEAR LOS PRODUCTOS EN LA BASE DE DATOS
        productos_db = (
            db.query(Producto)
            .filter(Producto.id.in_(list(cantidades.keys())))
            .order_by(Producto.id)
            .with_for_update()
            .all()
        )

        productos_por_id = {
            producto.id: producto
            for producto in productos_db
        }

        # COMPROBAR QUE TODOS LOS PRODUCTOS EXISTAN
        for producto_id in cantidades:
            if producto_id not in productos_por_id:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"El producto con ID {producto_id} no existe."
                )

        # VALIDAR DISPONIBILIDAD Y STOCK
        for producto_id, cantidad_solicitada in cantidades.items():
            producto_db = productos_por_id[producto_id]

            if not producto_db.activo:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"El producto '{producto_db.nombre}' ya no está disponible."
                )

            if producto_db.stock < cantidad_solicitada:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=(
                        f"Stock insuficiente para '{producto_db.nombre}'. "
                        f"Disponibles: {producto_db.stock}. "
                        f"Solicitadas: {cantidad_solicitada}."
                    )
                )

        # CREAR LOS DETALLES Y CALCULAR EL SUBTOTAL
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

        # DESCONTAR EL STOCK
        for producto_id, cantidad_solicitada in cantidades.items():
            producto_db = productos_por_id[producto_id]
            producto_db.stock -= cantidad_solicitada

        # CALCULAR EL TOTAL
        total = subtotal + costo_envio

        # CREAR EL PEDIDO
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

        db.add(pedido)

        # GUARDAR PEDIDO Y DESCUENTO DE STOCK EN UNA SOLA TRANSACCIÓN
        db.commit()
        db.refresh(pedido)

        return obtener_por_id(db, pedido.id)

    except HTTPException:
        db.rollback()
        raise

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
