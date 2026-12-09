
import { createContext, useEffect, useState } from 'react'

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

  useEffect(() => {
    localStorage.setItem('dreamy-beauty-cart', JSON.stringify(cart))
  }, [cart])

  // AGREGAR PRODUCTO VALIDANDO EL STOCK
  const addToCart = (product) => {
    const stock = Number(product.stock)

    if (!Number.isFinite(stock) || stock <= 0) {
      window.alert('Este producto no tiene unidades disponibles.')
      return
    }

    const existing = cart.find(
      (item) => item.id === product.id
    )

    const cantidadActual = existing
      ? Number(existing.quantity)
      : 0

    if (cantidadActual >= stock) {
      window.alert(
        `No puedes agregar más unidades. Solo hay ${stock} disponibles.`
      )
      return
    }

    if (existing) {
      setCart((currentCart) =>
        currentCart.map((item) =>
          item.id === product.id
            ? {
                ...item,
                ...product,
                quantity: Number(item.quantity) + 1,
              }
            : item
        )
      )
    } else {
      setCart((currentCart) => [
        ...currentCart,
        { ...product, quantity: 1 },
      ])
    }
  }

  // ELIMINAR PRODUCTO
  const removeFromCart = (id) => {
    setCart((currentCart) =>
      currentCart.filter((item) => item.id !== id)
    )
  }

  // ACTUALIZAR CANTIDAD VALIDANDO EL STOCK
  const updateQuantity = (id, quantity) => {
    const cantidad = Number(quantity)

    if (!Number.isInteger(cantidad) || cantidad < 1) return

    const producto = cart.find((item) => item.id === id)

    if (!producto) return

    const stock = Number(producto.stock)

    if (!Number.isFinite(stock) || stock <= 0) {
      window.alert('Este producto ya no tiene unidades disponibles.')
      return
    }

    if (cantidad > stock) {
      window.alert(
        `No puedes comprar ${cantidad} unidades. Solo hay ${stock} disponibles.`
      )

      setCart((currentCart) =>
        currentCart.map((item) =>
          item.id === id
            ? { ...item, quantity: stock }
            : item
        )
      )

      return
    }

    setCart((currentCart) =>
      currentCart.map((item) =>
        item.id === id
          ? { ...item, quantity: cantidad }
          : item
      )
    )
  }

  // VACIAR CARRITO
  const clearCart = () => setCart([])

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
