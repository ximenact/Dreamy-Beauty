
import { createContext, useEffect, useRef, useState } from 'react'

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

  // Mantiene siempre la versión más reciente del carrito
  const cartRef = useRef(cart)

  useEffect(() => {
    localStorage.setItem('dreamy-beauty-cart', JSON.stringify(cart))
    cartRef.current = cart
  }, [cart])

  // Actualizar el carrito sin utilizar cantidades desactualizadas
  const actualizarCarrito = (nuevoCarrito) => {
    cartRef.current = nuevoCarrito
    setCart(nuevoCarrito)
  }

  // AGREGAR PRODUCTO VALIDANDO EL STOCK
  const addToCart = (product) => {
    const stock = Number(product.stock)

    if (!Number.isInteger(stock) || stock <= 0) {
      window.alert('Este producto no tiene unidades disponibles.')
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
      window.alert(
        `¡Stock máximo alcanzado! No puedes agregar más unidades. Solo hay ${stock} disponibles.`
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

  // ACTUALIZAR CANTIDAD VALIDANDO EL STOCK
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
      window.alert('Este producto ya no tiene unidades disponibles.')
      return
    }

    if (cantidad > stock) {
      window.alert(
        `No puedes comprar ${cantidad} unidades. Solo hay ${stock} disponibles.`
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
    </CartContext.Provider>
  )
}
