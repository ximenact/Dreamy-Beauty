
import { createContext, useEffect, useRef, useState } from 'react'
import { PackageX, X, Sparkles } from 'lucide-react'

export const CartContext = createContext()

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem('dreamy-beauty-cart')
      return savedCart ? JSON.parse(savedCart) : []
    } catch {
      return []
    }
  })

  const [notification, setNotification] = useState(null)

  const cartRef = useRef(cart)
  const notificationTimer = useRef(null)

  useEffect(() => {
    localStorage.setItem('dreamy-beauty-cart', JSON.stringify(cart))
    cartRef.current = cart
  }, [cart])

  // NOTIFICACIÓN PERSONALIZADA
  const mostrarNotificacion = (mensaje, titulo = '¡Un momento!') => {
    if (notificationTimer.current) {
      clearTimeout(notificationTimer.current)
    }

    setNotification({ titulo, mensaje })

    notificationTimer.current = setTimeout(() => {
      setNotification(null)
    }, 4000)
  }

  const cerrarNotificacion = () => {
    if (notificationTimer.current) {
      clearTimeout(notificationTimer.current)
    }

    setNotification(null)
  }

  useEffect(() => {
    return () => {
      if (notificationTimer.current) {
        clearTimeout(notificationTimer.current)
      }
    }
  }, [])

  // ACTUALIZAR CARRITO
  const actualizarCarrito = (nuevoCarrito) => {
    cartRef.current = nuevoCarrito
    setCart(nuevoCarrito)
  }

  // AGREGAR PRODUCTO VALIDANDO EL STOCK
  const addToCart = (product) => {
    const stock = Number(product.stock)

    if (!Number.isInteger(stock) || stock <= 0) {
      mostrarNotificacion(
        'Este producto no tiene unidades disponibles.',
        'Producto agotado'
      )
      return
    }

    const carritoActual = cartRef.current

    const existing = carritoActual.find(
      (item) => String(item.id) === String(product.id)
    )

    const cantidadActual = existing
      ? Number(existing.quantity)
      : 0

    if (cantidadActual + 1 > stock) {
      mostrarNotificacion(
        `No puedes agregar más unidades. Solo hay ${stock} disponibles.`,
        '¡Stock máximo alcanzado!'
      )
      return
    }

    let nuevoCarrito

    if (existing) {
      nuevoCarrito = carritoActual.map((item) =>
        String(item.id) === String(product.id)
          ? {
              ...item,
              ...product,
              quantity: cantidadActual + 1,
            }
          : item
      )
    } else {
      nuevoCarrito = [
        ...carritoActual,
        { ...product, quantity: 1 },
      ]
    }

    actualizarCarrito(nuevoCarrito)
  }

  // ELIMINAR PRODUCTO
  const removeFromCart = (id) => {
    const nuevoCarrito = cartRef.current.filter(
      (item) => String(item.id) !== String(id)
    )

    actualizarCarrito(nuevoCarrito)
  }

  // ACTUALIZAR CANTIDAD VALIDANDO STOCK
  const updateQuantity = (id, quantity) => {
    const cantidad = Number(quantity)

    if (!Number.isInteger(cantidad) || cantidad < 1) return

    const carritoActual = cartRef.current

    const producto = carritoActual.find(
      (item) => String(item.id) === String(id)
    )

    if (!producto) return

    const stock = Number(producto.stock)

    if (!Number.isInteger(stock) || stock <= 0) {
      mostrarNotificacion(
        'Este producto ya no tiene unidades disponibles.',
        'Producto agotado'
      )
      return
    }

    if (cantidad > stock) {
      mostrarNotificacion(
        `No puedes comprar ${cantidad} unidades. Solo hay ${stock} disponibles.`,
        '¡Stock máximo alcanzado!'
      )
      return
    }

    const nuevoCarrito = carritoActual.map((item) =>
      String(item.id) === String(id)
        ? { ...item, quantity: cantidad }
        : item
    )

    actualizarCarrito(nuevoCarrito)
  }

  // VACIAR CARRITO
  const clearCart = () => {
    actualizarCarrito([])
  }

  const totalItems = cart.reduce(
    (total, item) => total + Number(item.quantity),
    0
  )

  const totalPrice = cart.reduce(
    (total, item) =>
      total + Number(item.price) * Number(item.quantity),
    0
  )

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}

      {/* NOTIFICACIÓN DREAMY BEAUTY */}
      {notification && (
        <div className="fixed top-5 right-5 z-[9999] w-[calc(100%-2.5rem)] max-w-sm animate-in slide-in-from-right-8 fade-in duration-300">
          <div className="relative overflow-hidden rounded-2xl border border-[#E5D9CB] bg-[#FDFBF7] shadow-[0_12px_40px_rgba(75,61,48,0.16)]">

            {/* Detalle superior */}
            <div className="h-1.5 bg-gradient-to-r from-[#EAF4F8] via-[#A9D0E3] to-[#85B5CD]" />

            <div className="flex items-start gap-3 p-4">

              {/* Icono */}
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF4F8] text-[#639BB8]">
                <PackageX size={23} strokeWidth={1.7} />
              </div>

              {/* Mensaje */}
              <div className="min-w-0 flex-1 pt-0.5">
                <div className="mb-1 flex items-center gap-1.5">
                  <Sparkles
                    size={14}
                    className="text-[#A58C70]"
                  />
                  <p className="text-sm font-semibold text-[#6B5343]">
                    {notification.titulo}
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-[#84766B]">
                  {notification.mensaje}
                </p>
              </div>

              {/* Cerrar */}
              <button
                type="button"
                onClick={cerrarNotificacion}
                aria-label="Cerrar notificación"
                className="rounded-full p-1.5 text-[#A99B8D] transition hover:bg-[#F1EAE1] hover:text-[#6B5343]"
              >
                <X size={17} />
              </button>
            </div>

            {/* Identidad de marca */}
            <div className="flex items-center justify-between border-t border-[#EEE6DC] bg-[#FFFCF7] px-4 py-2.5">
              <span className="text-[10px] font-semibold tracking-[0.18em] text-[#A18C78]">
                DREAMY BEAUTY
              </span>
              <span className="text-[10px] tracking-wide text-[#B4A698]">
                Cuidamos cada detalle ♡
              </span>
            </div>
          </div>
        </div>
      )}
    </CartContext.Provider>
  )
}
