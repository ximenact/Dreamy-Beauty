
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ShoppingBag,
  Trash2,
  ArrowLeft,
  Minus,
  Plus,
  ShoppingCart,
  X,
  LockKeyhole,
  Check,
  Truck,
  CreditCard,
  ShieldCheck,
  Package,
} from 'lucide-react'

import { useCart } from '../context/useCart'
import { useAuth } from '../context/useAuth'
import { useLanguage } from '../context/LanguageContext'

export default function Cart() {
  const navigate = useNavigate()
  const { language } = useLanguage()
  const en = language === 'en'

  const {
    cart,
    removeFromCart,
    updateQuantity,
    totalItems,
    totalPrice,
  } = useCart()

  const { user, isAuthenticated } = useAuth()

  const [showLoginModal, setShowLoginModal] = useState(false)

  const formatPrice = (price) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(Number(price || 0))

  const handleCheckout = () => {
    if (!isAuthenticated) {
      setShowLoginModal(true)
      return
    }

    if (user?.role !== 'cliente') {
      return
    }

    navigate('/checkout')
  }

  const goToLogin = () => {
    setShowLoginModal(false)
    navigate('/login')
  }

  const steps = [
    { label: en ? 'Cart' : 'Carrito', icon: ShoppingBag },
    { label: 'Checkout', icon: Package },
    { label: en ? 'Payment' : 'Pago', icon: CreditCard },
  ]

  return (
    <section className="min-h-screen bg-[#FFFCF7] px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-6xl">

        {/* Encabezado */}
        <div className="mb-9">
          <p className="mb-3 text-[11px] font-semibold tracking-[0.32em] text-[#83AEC3]">
            DREAMY BEAUTY
          </p>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-[#624D3F] sm:text-4xl">
                {en ? 'Your shopping cart' : 'Tu carrito de compras'}
              </h1>

              <p className="mt-2 text-sm text-[#927F70] sm:text-base">
                {en
                  ? `You have ${totalItems} product(s) in your cart.`
                  : `Tienes ${totalItems} producto(s) en tu carrito.`}
              </p>
            </div>

            <Link
              to="/catalogo"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#83AEC3] transition hover:text-[#624D3F]"
            >
              <ArrowLeft size={17} />
              {en ? 'Continue shopping' : 'Seguir comprando'}
            </Link>
          </div>
        </div>

        {/* Indicador de progreso */}
        <div className="mb-10 rounded-3xl border border-[#EDE7DE] bg-white px-4 py-6 shadow-sm sm:px-10">
          <div className="mx-auto flex max-w-2xl items-center justify-between">
            {steps.map((step, index) => {
              const Icon = step.icon
              const active = index === 0
              const completed = index < 0

              return (
                <div key={step.label} className="flex flex-1 items-center">
                  <div className="flex flex-col items-center gap-2">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-full transition ${
                        active
                          ? 'bg-[#A9D0E3] text-[#594A40] shadow-md shadow-[#A9D0E3]/30'
                          : completed
                            ? 'bg-[#EAF4F8] text-[#83AEC3]'
                            : 'bg-[#F5F1EB] text-[#B6A99C]'
                      }`}
                    >
                      {completed ? <Check size={19} /> : <Icon size={19} />}
                    </div>

                    <span
                      className={`text-xs font-semibold sm:text-sm ${
                        active ? 'text-[#624D3F]' : 'text-[#B6A99C]'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>

                  {index !== steps.length - 1 && (
                    <div className="mx-2 mb-6 h-[2px] flex-1 bg-[#EDE7DE] sm:mx-5" />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {cart.length === 0 ? (
          /* Carrito vacío */
          <div className="overflow-hidden rounded-[2rem] border border-[#E7EDF0] bg-white shadow-sm">
            <div className="bg-gradient-to-br from-[#EAF4F8] to-[#F7F5EF] px-6 py-16 text-center sm:py-20">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-white shadow-sm">
                <ShoppingBag size={39} className="text-[#83AEC3]" />
              </div>

              <h2 className="mt-7 text-2xl font-semibold text-[#624D3F]">
                {en ? 'Your cart is waiting for you' : 'Tu carrito te está esperando'}
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#927F70] sm:text-base">
                {en
                  ? 'It looks like you have not added any products yet. Discover your next beauty favorites!'
                  : 'Parece que todavía no has agregado productos. ¡Descubre tus próximos favoritos de belleza!'}
              </p>

              <Link
                to="/catalogo"
                className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-[#A9D0E3] px-8 py-4 text-sm font-semibold text-[#594A40] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#91BDD3]"
              >
                <ShoppingBag size={17} />
                {en ? 'Explore the store' : 'Explorar catálogo'}
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-3">

            {/* Lista de productos */}
            <div className="space-y-5 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-[#624D3F]">
                  {en ? 'Selected products' : 'Productos seleccionados'}
                </h2>

                <span className="rounded-full bg-[#EAF4F8] px-4 py-1.5 text-xs font-semibold text-[#719EB5]">
                  {totalItems} {en ? 'items' : 'artículos'}
                </span>
              </div>

              {cart.map((product) => (
                <article
                  key={product.id}
                  className="group rounded-3xl border border-[#EEE8E0] bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md sm:p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

                    {/* Imagen */}
                    <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-2xl bg-[#F5F2ED] sm:h-32 sm:w-32">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>

                    {/* Información */}
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#83AEC3]">
                        {product.category}
                      </p>

                      <h3 className="mt-2 text-lg font-semibold text-[#624D3F]">
                        {product.name}
                      </h3>

                      <p className="mt-2 text-sm text-[#A28F80]">
                        {en ? 'Unit price' : 'Precio unitario'}
                      </p>

                      <p className="mt-0.5 font-semibold text-[#83AEC3]">
                        {formatPrice(product.price)}
                      </p>

                      {/* Controles de cantidad */}
                      <div className="mt-4 flex flex-wrap items-center gap-4">
                        <div className="inline-flex items-center gap-3 rounded-full border border-[#E6EDF0] bg-[#F8FBFC] p-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(product.id, product.quantity - 1)
                            }
                            disabled={product.quantity <= 1}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-[#719EB5] transition hover:bg-[#EAF4F8] disabled:cursor-not-allowed disabled:opacity-30"
                            aria-label={en ? 'Decrease quantity' : 'Disminuir cantidad'}
                          >
                            <Minus size={14} />
                          </button>

                          <span className="min-w-5 text-center text-sm font-semibold text-[#624D3F]">
                            {product.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(product.id, product.quantity + 1)
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-full text-[#719EB5] transition hover:bg-[#EAF4F8]"
                            aria-label={en ? 'Increase quantity' : 'Aumentar cantidad'}
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <span className="text-xs text-[#A28F80]">
                          {en ? 'Quantity' : 'Cantidad'}: {product.quantity}
                        </span>
                      </div>
                    </div>

                    {/* Precio y eliminar */}
                    <div className="flex items-center justify-between border-t border-[#F0EBE5] pt-4 sm:flex-col sm:items-end sm:justify-between sm:self-stretch sm:border-0 sm:pt-1">
                      <div className="text-left sm:text-right">
                        <p className="text-xs text-[#A28F80]">
                          {en ? 'Total' : 'Total'}
                        </p>

                        <p className="mt-1 text-lg font-semibold text-[#624D3F]">
                          {formatPrice(Number(product.price) * product.quantity)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium text-[#B99A89] transition hover:bg-red-50 hover:text-red-400"
                        aria-label={en ? 'Remove product' : 'Eliminar producto'}
                      >
                        <Trash2 size={15} />
                        {en ? 'Remove' : 'Eliminar'}
                      </button>
                    </div>
                  </div>
                </article>
              ))}

              {/* Información de envío */}
              <div className="flex gap-4 rounded-3xl border border-[#E5EDF0] bg-[#F2F8FA] p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#83AEC3]">
                  <Truck size={21} />
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[#624D3F]">
                    {en ? 'Shipping information' : 'Información de envío'}
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-[#927F70]">
                    {en
                      ? 'Your shipping cost will be calculated automatically during checkout. Orders of $100,000 COP or more qualify for free shipping.'
                      : 'El costo de envío se calculará automáticamente durante el checkout. Los pedidos de $100.000 COP o más tienen envío gratis.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Resumen */}
            <aside className="lg:sticky lg:top-8">
              <div className="overflow-hidden rounded-[2rem] border border-[#EAE2D8] bg-white shadow-sm">
                <div className="bg-[#F3EBDF] px-6 py-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#83AEC3]">
                      <ShoppingCart size={20} />
                    </div>

                    <div>
                      <h2 className="text-lg font-semibold text-[#624D3F]">
                        {en ? 'Order summary' : 'Resumen de compra'}
                      </h2>

                      <p className="text-xs text-[#927F70]">
                        {en ? 'Your purchase details' : 'Detalles de tu compra'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex justify-between text-sm text-[#927F70]">
                    <span>{en ? 'Products' : 'Productos'}</span>
                    <span className="font-medium text-[#624D3F]">
                      {totalItems}
                    </span>
                  </div>

                  <div className="mt-5 flex justify-between text-sm text-[#927F70]">
                    <span>{en ? 'Subtotal' : 'Subtotal'}</span>
                    <span className="font-medium text-[#624D3F]">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>

                  <div className="my-6 border-t border-dashed border-[#E5DCCF]" />

                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#624D3F]">
                        {en ? 'Estimated total' : 'Total estimado'}
                      </p>
                      <p className="mt-1 text-xs text-[#A28F80]">
                        {en ? 'Shipping calculated at checkout' : 'Envío calculado en el checkout'}
                      </p>
                    </div>

                    <p className="text-xl font-bold text-[#83AEC3]">
                      {formatPrice(totalPrice)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleCheckout}
                    className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-[#A9D0E3] px-5 py-4 text-sm font-semibold text-[#594A40] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#91BDD3] hover:shadow-md"
                  >
                    {en ? 'Continue to checkout' : 'Continuar al checkout'}
                    <ArrowLeft className="rotate-180" size={17} />
                  </button>

                  <p className="mt-4 text-center text-xs leading-5 text-[#927F70]">
                    {isAuthenticated
                      ? en
                        ? 'Review your delivery information in the next step.'
                        : 'Revisa tus datos de entrega en el siguiente paso.'
                      : en
                        ? 'You must log in to complete your purchase.'
                        : 'Debes iniciar sesión para finalizar tu compra.'}
                  </p>

                  <div className="mt-6 flex items-center justify-center gap-2 border-t border-[#F0EBE5] pt-5 text-xs text-[#A28F80]">
                    <ShieldCheck size={16} className="text-[#83AEC3]" />
                    {en ? 'Secure checkout' : 'Proceso de compra seguro'}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>

      {/* Modal de inicio de sesión */}
      {showLoginModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#302820]/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowLoginModal(false)
            }
          }}
        >
          <div className="relative w-full max-w-md rounded-[2rem] border border-white/60 bg-[#FDFBF7] p-7 shadow-2xl sm:p-9">
            <button
              type="button"
              onClick={() => setShowLoginModal(false)}
              className="absolute right-5 top-5 rounded-full p-2 text-[#8B796B] transition hover:bg-[#EAF4F8]"
              aria-label={en ? 'Close window' : 'Cerrar ventana'}
            >
              <X size={20} />
            </button>

            <div className="py-4 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF3F7] text-[#83AEC3]">
                <LockKeyhole size={28} />
              </div>

              <p className="mt-5 text-[10px] font-semibold tracking-[0.3em] text-[#83AEC3]">
                DREAMY BEAUTY
              </p>

              <h2 className="mt-3 text-2xl font-semibold text-[#624D3F]">
                {en ? 'Just a moment!' : '¡Un momento!'}
              </h2>

              <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#927F70]">
                {en
                  ? 'You need to log in before placing your order. If you do not have an account yet, you can register for free.'
                  : 'Para finalizar tu pedido necesitas iniciar sesión primero. Si todavía no tienes una cuenta, puedes registrarte gratuitamente.'}
              </p>

              <button
                type="button"
                onClick={goToLogin}
                className="mt-7 w-full rounded-full bg-[#A9D0E3] py-3.5 text-sm font-semibold text-[#594A40] transition hover:bg-[#91BDD3]"
              >
                {en ? 'Log in' : 'Iniciar sesión'}
              </button>

              <button
                type="button"
                onClick={goToLogin}
                className="mt-4 text-sm font-medium text-[#83AEC3] hover:underline"
              >
                {en ? 'Create an account' : 'Ir a crear una cuenta'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
