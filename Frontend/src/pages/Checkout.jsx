
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  LockKeyhole,
  MapPin,
  Package,
  ShoppingBag,
  Truck,
  UserRound,
  Mail,
  Phone,
  LoaderCircle,
  ShieldCheck,
  Building2,
  Wallet,
  AlertCircle,
  ClipboardCheck,
  ReceiptText,
  CalendarDays,
  Clock3,
} from 'lucide-react'

import { useCart } from '../context/useCart'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const formatCOP = (value) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)

const Checkout = () => {
  const { cart, totalPrice, totalItems, clearCart } = useCart()
  const { user, token } = useAuth()
  const { language } = useLanguage()

  const isEnglish = language === 'en'

  const [etapa, setEtapa] = useState('entrega')
  const [telefono, setTelefono] = useState(user?.phone || '')
  const [direccion, setDireccion] = useState(user?.address || '')
  const [ciudad, setCiudad] = useState('')
  const [departamento, setDepartamento] = useState('')

  const [metodoPago, setMetodoPago] = useState('tarjeta')
  const [titular, setTitular] = useState('')
  const [numeroTarjeta, setNumeroTarjeta] = useState('')
  const [vencimiento, setVencimiento] = useState('')
  const [cvv, setCvv] = useState('')
  const [banco, setBanco] = useState('')
  const [confirmacionTransferencia, setConfirmacionTransferencia] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [pedidoCreado, setPedidoCreado] = useState(false)
  const [pedidoId, setPedidoId] = useState(null)
  const [pagoRechazado, setPagoRechazado] = useState(false)
  const [pedidoDetalle, setPedidoDetalle] = useState(null)

  const costoEnvio = useMemo(
    () => (Number(totalPrice) < 100000 ? 10000 : 0),
    [totalPrice]
  )

  const totalFinal = Number(totalPrice) + costoEnvio

  const nombreCompleto = `${user?.name || ''} ${user?.lastName || ''}`.trim()

  const t = {
    title: isEnglish ? 'Checkout' : 'Finalizar compra',
    subtitle: isEnglish
      ? 'Review your order and complete your delivery information.'
      : 'Revisa tu pedido y completa la información de entrega.',
    cart: isEnglish ? 'Cart' : 'Carrito',
    checkout: isEnglish ? 'Checkout' : 'Entrega',
    payment: isEnglish ? 'Payment' : 'Pago',
    deliveryTitle: isEnglish ? 'Delivery information' : 'Información de entrega',
    deliveryDescription: isEnglish
      ? 'Where should we send your order?'
      : '¿A dónde enviamos tu pedido?',
    fullName: isEnglish ? 'Full name' : 'Nombre completo',
    email: isEnglish ? 'Email address' : 'Correo electrónico',
    phone: isEnglish ? 'Contact phone' : 'Teléfono de contacto',
    address: isEnglish ? 'Delivery address' : 'Dirección de entrega',
    city: isEnglish ? 'City' : 'Ciudad',
    department: isEnglish ? 'Department' : 'Departamento',
    continue: isEnglish ? 'Continue to payment' : 'Continuar al pago',
    back: isEnglish ? 'Back to cart' : 'Volver al carrito',
    summary: isEnglish ? 'Order summary' : 'Resumen de compra',
    products: isEnglish ? 'Products' : 'Productos',
    subtotal: isEnglish ? 'Subtotal' : 'Subtotal',
    shipping: isEnglish ? 'Shipping' : 'Envío',
    free: isEnglish ? 'Free' : 'Gratis',
    total: isEnglish ? 'Total' : 'Total',
    shippingNote: isEnglish
      ? 'Free shipping on orders of $100,000 COP or more.'
      : 'Envío gratis en compras iguales o superiores a $100.000.',
    paymentTitle: isEnglish ? 'Payment method' : 'Método de pago',
    paymentDescription: isEnglish
      ? 'Choose your preferred payment method.'
      : 'Selecciona tu método de pago preferido.',
    card: isEnglish ? 'Credit or debit card' : 'Tarjeta crédito o débito',
    pse: 'PSE',
    transfer: isEnglish ? 'Bank transfer' : 'Transferencia bancaria',
    cardNumber: isEnglish ? 'Card number' : 'Número de tarjeta',
    holder: isEnglish ? 'Cardholder name' : 'Nombre del titular',
    expiry: isEnglish ? 'Expiry date (MM/YY)' : 'Vencimiento (MM/AA)',
    securityCode: isEnglish ? 'Security code' : 'Código de seguridad',
    bank: isEnglish ? 'Select your bank' : 'Selecciona tu banco',
    selectBank: isEnglish ? 'Choose a bank' : 'Selecciona un banco',
    transferConfirm: isEnglish
      ? 'I confirm the bank transfer.'
      : 'Confirmo la transferencia bancaria.',
    pay: isEnglish ? 'Confirm purchase' : 'Confirmar compra',
    processing: isEnglish ? 'Processing...' : 'Procesando...',
    secure: isEnglish
      ? 'Your payment details are not stored or sent to the server.'
      : 'Los datos de tu tarjeta no se almacenan ni se envían al servidor.',
    rejectedTitle: isEnglish ? 'Payment declined' : 'Pago rechazado',
    rejectedMessage: isEnglish
      ? 'The payment could not be completed. Please check your information or choose another method.'
      : 'No fue posible completar el pago. Verifica tus datos o selecciona otro método de pago.',
    successTitle: isEnglish ? 'Thank you for your purchase!' : '¡Gracias por tu compra!',
    successMessage: isEnglish
      ? 'Your order has been successfully registered.'
      : 'Tu pedido ha sido registrado correctamente. Aquí tienes el resumen de tu compra.',
    orderNumber: isEnglish ? 'Order number' : 'Número de pedido',
    continueShopping: isEnglish ? 'Continue shopping' : 'Seguir comprando',
    myOrders: isEnglish ? 'View my orders' : 'Ver mis pedidos',
    empty: isEnglish ? 'Your cart is empty' : 'Tu carrito está vacío',
    emptyDescription: isEnglish
      ? 'Add some products before proceeding to checkout.'
      : 'Agrega algunos productos antes de continuar con tu compra.',
    viewCart: isEnglish ? 'Go to cart' : 'Ir al carrito',
    required: isEnglish
      ? 'Please complete all required fields.'
      : 'Por favor, completa todos los campos obligatorios.',
    invalidPhone: isEnglish
      ? 'Enter a valid contact phone number.'
      : 'Ingresa un número de teléfono válido.',
    invalidCard: isEnglish
      ? 'Enter a valid card number (13 to 19 digits).'
      : 'Ingresa un número de tarjeta válido (13 a 19 dígitos).',
    invalidExpiry: isEnglish
      ? 'Enter the expiry date in MM/YY format.'
      : 'Ingresa el vencimiento en formato MM/AA.',
    invalidCVV: isEnglish
      ? 'Enter a valid security code with 3 or 4 digits.'
      : 'Ingresa un código de seguridad válido de 3 o 4 dígitos.',
    transferRequired: isEnglish
      ? 'Confirm the transfer to continue.'
      : 'Confirma la transferencia para continuar.',
    genericError: isEnglish
      ? 'Something went wrong while registering your order.'
      : 'Ocurrió un error al registrar tu pedido.',
    deliveryStep: isEnglish ? 'Delivery' : 'Entrega',
    changeMethod: isEnglish ? 'Change payment method' : 'Cambiar método de pago',
    orderStatus: isEnglish ? 'Order status' : 'Estado del pedido',
    pending: isEnglish ? 'Pending' : 'Pendiente',
    orderDetails: isEnglish ? 'Purchase details' : 'Detalle de compra',
    deliveryDetails: isEnglish ? 'Delivery details' : 'Datos de entrega',
    paymentDetails: isEnglish ? 'Payment details' : 'Información del pago',
    quantity: isEnglish ? 'Quantity' : 'Cantidad',
    date: isEnglish ? 'Purchase date' : 'Fecha de compra',
    paymentMethod: isEnglish ? 'Payment method' : 'Método de pago',
    invoice: isEnglish ? 'Purchase receipt' : 'Comprobante de compra',
    registered: isEnglish ? 'Order registered' : 'Pedido registrado',
    customer: isEnglish ? 'Customer' : 'Cliente',
    address: isEnglish ? 'Address' : 'Dirección',
    phoneLabel: isEnglish ? 'Phone' : 'Teléfono',
    thankYou: isEnglish
      ? 'Thank you for choosing Dreamy Beauty.'
      : 'Gracias por elegir Dreamy Beauty.',
  }

  const getPaymentLabel = (method) => {
    const methods = {
      tarjeta: t.card,
      pse: 'PSE',
      transferencia: t.transfer,
    }

    return methods[method] || method || '—'
  }

  const getStatusLabel = (status) => {
    const normalized = String(status || 'pendiente').toLowerCase()

    const statuses = {
      pendiente: isEnglish ? 'Pending' : 'Pendiente',
      confirmado: isEnglish ? 'Confirmed' : 'Confirmado',
      enviado: isEnglish ? 'Shipped' : 'Enviado',
      entregado: isEnglish ? 'Delivered' : 'Entregado',
      cancelado: isEnglish ? 'Cancelled' : 'Cancelado',
    }

    return statuses[normalized] || status || t.pending
  }

  const handleDeliverySubmit = (event) => {
    event.preventDefault()
    setError('')

    if (!telefono.trim() || !direccion.trim() || !ciudad.trim() || !departamento.trim()) {
      setError(t.required)
      return
    }

    if (!/^\d{7,10}$/.test(telefono.replace(/\s/g, ''))) {
      setError(t.invalidPhone)
      return
    }

    setEtapa('pago')
  }

  const handlePayment = async (event) => {
    event.preventDefault()
    setError('')
    setPagoRechazado(false)

    if (metodoPago === 'tarjeta') {
      const digits = numeroTarjeta.replace(/\D/g, '')

      if (!titular.trim()) {
        setError(t.required)
        return
      }

      if (digits.length < 13 || digits.length > 19) {
        setError(t.invalidCard)
        return
      }

      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(vencimiento)) {
        setError(t.invalidExpiry)
        return
      }

      if (!/^\d{3,4}$/.test(cvv)) {
        setError(t.invalidCVV)
        return
      }

      if (digits.endsWith('0000')) {
        setPagoRechazado(true)
        return
      }
    }

    if (metodoPago === 'pse' && !banco) {
      setError(t.required)
      return
    }

    if (metodoPago === 'transferencia' && !confirmacionTransferencia) {
      setError(t.transferRequired)
      return
    }

    setLoading(true)

    try {
      const productosPedido = cart.map((product) => ({
        producto_id: Number(product.id),
        nombre_producto: product.name,
        categoria: product.category,
        imagen: product.image || null,
        precio_unitario: Number(product.price),
        cantidad: Number(product.quantity),
      }))

      const detalleLocal = {
        productos: productosPedido.map((product, index) => ({
          ...product,
          imagen: cart[index]?.image || null,
        })),
        nombre: nombreCompleto,
        correo: user?.email || '',
        telefono: telefono.trim(),
        direccion: direccion.trim(),
        ciudad: ciudad.trim(),
        departamento: departamento.trim(),
        metodoPago,
        subtotal: Number(totalPrice),
        envio: costoEnvio,
        total: totalFinal,
        fecha: new Date().toLocaleDateString(
          isEnglish ? 'en-US' : 'es-CO',
          { year: 'numeric', month: 'long', day: 'numeric' }
        ),
      }

      const response = await fetch(`${API_URL}/pedidos/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productos: productosPedido,
          telefono_contacto: telefono.trim(),
          direccion_entrega: direccion.trim(),
          ciudad: ciudad.trim(),
          departamento: departamento.trim(),
          metodo_pago: metodoPago,
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(data.detail || t.genericError)
      }

      const idPedido = data.id ?? data.pedido_id ?? null

      setPedidoId(idPedido)
      setPedidoDetalle({
        ...detalleLocal,
        id: idPedido,
        estado: data.estado || data.estado_pedido || 'pendiente',
        estadoPago: data.estado_pago || 'aprobado',
        fecha: data.fecha_creacion
          ? new Date(data.fecha_creacion).toLocaleDateString(
              isEnglish ? 'en-US' : 'es-CO',
              { year: 'numeric', month: 'long', day: 'numeric' }
            )
          : detalleLocal.fecha,
      })

      setPedidoCreado(true)
      clearCart()
    } catch (err) {
      setError(err.message || t.genericError)
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'w-full rounded-2xl border border-[#E5D9CC] bg-white px-5 py-4 text-sm text-[#624D3F] outline-none transition placeholder:text-[#B5A69A] focus:border-[#83AEC3]'

  const labelClass = 'mb-2 block text-sm font-semibold text-[#624D3F]'

  // Confirmación de compra: comprobante con el detalle del pedido.
  if (pedidoCreado && pedidoDetalle) {
    return (
      <section className="min-h-screen bg-[#FFFCF7] px-4 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-5xl">
          <div className="mb-9 text-center">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.32em] text-[#83AEC3]">
              DREAMY BEAUTY
            </p>

            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF4F8] text-[#83AEC3]">
              <CheckCircle2 size={34} />
            </div>

            <h1 className="text-3xl font-semibold tracking-tight text-[#624D3F] sm:text-4xl">
              {t.successTitle}
            </h1>

            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#927F70] sm:text-base">
              {t.successMessage}
            </p>
          </div>

          <div className="overflow-hidden rounded-[2rem] border border-[#EAE2D8] bg-white shadow-sm">
            <div className="bg-[#F3EBDF] px-6 py-7 sm:px-9">
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#927F70]">
                    DREAMY BEAUTY
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold text-[#624D3F]">
                    {t.invoice}
                  </h2>
                  <p className="mt-1 text-sm text-[#927F70]">
                    {t.thankYou}
                  </p>
                </div>

                <div className="sm:text-right">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#927F70]">
                    {t.orderNumber}
                  </p>
                  <p className="mt-1 text-3xl font-bold text-[#624D3F]">
                    #{pedidoDetalle.id ?? pedidoId ?? '—'}
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-sm text-[#927F70] sm:justify-end">
                    <CalendarDays size={15} />
                    {pedidoDetalle.fecha}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-9">
              <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-[#E5EDF0] bg-[#F2F8FA] p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#83AEC3]">
                    <Package size={22} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#927F70]">
                      {t.orderStatus}
                    </p>
                    <p className="mt-1 font-semibold text-[#624D3F]">
                      {getStatusLabel(pedidoDetalle.estado)}
                    </p>
                  </div>
                </div>

                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#648B70]">
                  <CheckCircle2 size={15} />
                  {t.registered}
                </span>
              </div>

              <div className="mb-8 grid gap-6 sm:grid-cols-2">
                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <UserRound size={18} className="text-[#83AEC3]" />
                    <h3 className="font-semibold text-[#624D3F]">
                      {t.customer}
                    </h3>
                  </div>

                  <p className="text-sm font-semibold text-[#624D3F]">
                    {pedidoDetalle.nombre || '—'}
                  </p>
                  <p className="mt-2 flex items-center gap-2 break-all text-sm text-[#927F70]">
                    <Mail size={15} className="shrink-0 text-[#83AEC3]" />
                    {pedidoDetalle.correo || '—'}
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-sm text-[#927F70]">
                    <Phone size={15} className="shrink-0 text-[#83AEC3]" />
                    {pedidoDetalle.telefono || '—'}
                  </p>
                </div>

                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <MapPin size={18} className="text-[#83AEC3]" />
                    <h3 className="font-semibold text-[#624D3F]">
                      {t.deliveryDetails}
                    </h3>
                  </div>

                  <p className="text-sm font-semibold text-[#624D3F]">
                    {pedidoDetalle.direccion || '—'}
                  </p>
                  <p className="mt-2 text-sm text-[#927F70]">
                    {pedidoDetalle.ciudad}, {pedidoDetalle.departamento}
                  </p>
                </div>
              </div>

              <div className="border-t border-dashed border-[#E5DCCF] pt-7">
                <div className="mb-5 flex items-center gap-2">
                  <ReceiptText size={19} className="text-[#83AEC3]" />
                  <h3 className="font-semibold text-[#624D3F]">
                    {t.orderDetails}
                  </h3>
                </div>

                <div className="hidden grid-cols-[1fr_auto_auto] gap-4 rounded-xl bg-[#F8F5F0] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#927F70] sm:grid">
                  <span>{t.products}</span>
                  <span>{t.quantity}</span>
                  <span className="text-right">{t.subtotal}</span>
                </div>

                <div className="divide-y divide-[#F0EAE2]">
                  {pedidoDetalle.productos.map((product, index) => (
                    <div
                      key={`${product.producto_id}-${index}`}
                      className="flex items-center gap-4 py-4"
                    >
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#F5F1EB]">
                        {product.imagen ? (
                          <img
                            src={product.imagen}
                            alt={product.nombre_producto}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package size={23} className="text-[#B5A69A]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#624D3F]">
                          {product.nombre_producto}
                        </p>
                        <p className="mt-1 text-xs text-[#927F70]">
                          {formatCOP(product.precio_unitario)} × {product.cantidad}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-[#927F70] sm:hidden">
                          {t.quantity}: {product.cantidad}
                        </p>
                        <p className="hidden text-sm text-[#927F70] sm:block">
                          {product.cantidad}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#624D3F]">
                          {formatCOP(product.precio_unitario * product.cantidad)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid gap-6 border-t border-dashed border-[#E5DCCF] pt-7 sm:grid-cols-2">
                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <CreditCard size={18} className="text-[#83AEC3]" />
                    <h3 className="font-semibold text-[#624D3F]">
                      {t.paymentDetails}
                    </h3>
                  </div>
                  <p className="text-sm text-[#927F70]">
                    {t.paymentMethod}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#624D3F]">
                    {getPaymentLabel(pedidoDetalle.metodoPago)}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F8F5F0] p-5">
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between text-[#927F70]">
                      <span>{t.subtotal}</span>
                      <span>{formatCOP(pedidoDetalle.subtotal)}</span>
                    </div>

                    <div className="flex justify-between text-[#927F70]">
                      <span>{t.shipping}</span>
                      <span className={pedidoDetalle.envio === 0 ? 'font-semibold text-[#648B70]' : ''}>
                        {pedidoDetalle.envio === 0 ? t.free : formatCOP(pedidoDetalle.envio)}
                      </span>
                    </div>

                    <div className="border-t border-dashed border-[#D8C8B8] pt-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-bold text-[#624D3F]">
                          {t.total}
                        </span>
                        <span className="text-2xl font-bold text-[#624D3F]">
                          {formatCOP(pedidoDetalle.total)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-col justify-center gap-3 border-t border-[#EEE8E0] pt-7 sm:flex-row">
                <Link
                  to="/catalogo"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#A9D0E3] px-8 py-4 text-sm font-semibold text-[#594A40] transition hover:bg-[#91BDD3]"
                >
                  <ShoppingBag size={17} />
                  {t.continueShopping}
                </Link>

                <Link
                  to="/mi-cuenta"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D8C8B8] px-8 py-4 text-sm font-semibold text-[#624D3F] transition hover:bg-[#FFFCF7]"
                >
                  <UserRound size={17} />
                  {t.myOrders}
                </Link>
              </div>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-[#A99A8C]">
            {t.thankYou} · Dreamy Beauty
          </p>
        </div>
      </section>
    )
  }

  if (!cart.length) {
    return (
      <section className="min-h-screen bg-[#FFFCF7] px-4 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-2xl overflow-hidden rounded-[2rem] border border-[#E7EDF0] bg-white text-center shadow-sm">
          <div className="bg-gradient-to-br from-[#EAF4F8] to-[#F7F5EF] px-6 py-12 sm:px-10">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-white text-[#83AEC3] shadow-sm">
              <ShoppingBag size={34} />
            </div>

            <h1 className="text-3xl font-semibold text-[#624D3F]">
              {t.empty}
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#927F70]">
              {t.emptyDescription}
            </p>

            <Link
              to="/catalogo"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#A9D0E3] px-8 py-4 font-semibold text-[#594A40] transition hover:bg-[#91BDD3]"
            >
              {t.viewCart}
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="min-h-screen bg-[#FFFCF7] px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.32em] text-[#83AEC3]">
              DREAMY BEAUTY
            </p>

            <h1 className="text-3xl font-semibold tracking-tight text-[#624D3F] sm:text-4xl">
              {t.title}
            </h1>

            <p className="mt-3 text-sm text-[#927F70] sm:text-base">
              {t.subtitle}
            </p>
          </div>

          <Link
            to="/carrito"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#83AEC3] transition hover:text-[#624D3F]"
          >
            <ArrowLeft size={17} />
            {t.back}
          </Link>
        </div>

        {/* Indicador de etapas: mismo diseño del carrito */}
        <div className="mb-10 rounded-3xl border border-[#EDE7DE] bg-white px-4 py-6 shadow-sm sm:px-10">
          <div className="mx-auto flex w-full max-w-2xl items-center">
            <div className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#A9D0E3] text-[#594A40] shadow-md shadow-[#A9D0E3]/30">
                <Check size={19} />
              </div>
              <span className="text-xs font-semibold text-[#624D3F]">
                {t.cart}
              </span>
            </div>

            <div className="h-[2px] flex-1 bg-[#A9D0E3]" />

            <div className="flex flex-1 flex-col items-center gap-2">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-full ${
                  etapa === 'entrega'
                    ? 'bg-[#A9D0E3] text-[#594A40] shadow-md shadow-[#A9D0E3]/30'
                    : 'bg-[#A9D0E3] text-[#594A40]'
                }`}
              >
                {etapa === 'pago' ? <Check size={19} /> : <Package size={19} />}
              </div>
              <span className="text-xs font-semibold text-[#624D3F]">
                {t.checkout}
              </span>
            </div>

            <div
              className={`h-[2px] flex-1 ${
                etapa === 'pago' ? 'bg-[#A9D0E3]' : 'bg-[#EDE7DE]'
              }`}
            />

            <div className="flex flex-1 flex-col items-center gap-2">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-full ${
                  etapa === 'pago'
                    ? 'bg-[#A9D0E3] text-[#594A40] shadow-md shadow-[#A9D0E3]/30'
                    : 'bg-[#F5F1EB] text-[#B6A99C]'
                }`}
              >
                <CreditCard size={19} />
              </div>
              <span
                className={`text-xs font-semibold ${
                  etapa === 'pago' ? 'text-[#624D3F]' : 'text-[#B6A99C]'
                }`}
              >
                {t.payment}
              </span>
            </div>
          </div>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            {etapa === 'entrega' ? (
              <form
                onSubmit={handleDeliverySubmit}
                className="rounded-3xl border border-[#EEE8E0] bg-white p-5 shadow-sm sm:p-7"
              >
                <div className="mb-8 flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF4F8] text-[#83AEC3]">
                    <MapPin size={23} />
                  </div>

                  <div>
                    <h2 className="text-xl font-semibold text-[#624D3F]">
                      {t.deliveryTitle}
                    </h2>
                    <p className="mt-1 text-sm text-[#927F70]">
                      {t.deliveryDescription}
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className={labelClass}>{t.fullName}</label>
                    <div className="flex items-center gap-3 rounded-2xl bg-[#FFFCF7] px-5 py-4">
                      <UserRound size={18} className="shrink-0 text-[#83AEC3]" />
                      <span className="text-sm text-[#624D3F]">
                        {nombreCompleto}
                      </span>
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>{t.email}</label>
                    <div className="flex items-center gap-3 rounded-2xl bg-[#FFFCF7] px-5 py-4">
                      <Mail size={18} className="shrink-0 text-[#83AEC3]" />
                      <span className="text-sm text-[#624D3F]">
                        {user?.email || ''}
                      </span>
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>{t.phone} *</label>
                    <div className="flex items-center gap-3 rounded-2xl border border-[#E5D9CC] bg-white px-5 focus-within:border-[#83AEC3]">
                      <Phone size={18} className="shrink-0 text-[#83AEC3]" />
                      <input
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value)}
                        maxLength={10}
                        inputMode="numeric"
                        placeholder="3001234567"
                        className="w-full bg-transparent py-4 text-sm text-[#624D3F] outline-none"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>{t.address} *</label>
                    <div className="flex items-center gap-3 rounded-2xl border border-[#E5D9CC] bg-white px-5 focus-within:border-[#83AEC3]">
                      <MapPin size={18} className="shrink-0 text-[#83AEC3]" />
                      <input
                        value={direccion}
                        onChange={(e) => setDireccion(e.target.value)}
                        maxLength={80}
                        placeholder={isEnglish ? 'Street, number, apartment...' : 'Calle, número, apartamento...'}
                        className="w-full bg-transparent py-4 text-sm text-[#624D3F] outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>{t.city} *</label>
                    <input
                      value={ciudad}
                      onChange={(e) => setCiudad(e.target.value)}
                      maxLength={60}
                      placeholder={isEnglish ? 'Your city' : 'Tu ciudad'}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>{t.department} *</label>
                    <input
                      value={departamento}
                      onChange={(e) => setDepartamento(e.target.value)}
                      maxLength={60}
                      placeholder={isEnglish ? 'Your department' : 'Tu departamento'}
                      className={inputClass}
                    />
                  </div>
                </div>

                {error && (
                  <div className="mt-6 flex items-start gap-2 rounded-2xl bg-red-50 p-4 text-sm text-red-600">
                    <AlertCircle size={18} className="mt-0.5 shrink-0" />
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-[#A9D0E3] px-7 py-4 font-semibold text-[#594A40] transition hover:bg-[#91BDD3]"
                >
                  {t.continue}
                  <ArrowRight size={18} />
                </button>
              </form>
            ) : (
              <form
                onSubmit={handlePayment}
                className="rounded-3xl border border-[#EEE8E0] bg-white p-5 shadow-sm sm:p-7"
              >
                <div className="mb-8 flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF4F8] text-[#83AEC3]">
                    <CreditCard size={23} />
                  </div>

                  <div>
                    <h2 className="text-xl font-semibold text-[#624D3F]">
                      {t.paymentTitle}
                    </h2>
                    <p className="mt-1 text-sm text-[#927F70]">
                      {t.paymentDescription}
                    </p>
                  </div>
                </div>

                <div className="mb-8 grid gap-3 sm:grid-cols-3">
                  {[
                    { id: 'tarjeta', label: t.card, Icon: CreditCard },
                    { id: 'pse', label: t.pse, Icon: Building2 },
                    { id: 'transferencia', label: t.transfer, Icon: Wallet },
                  ].map(({ id, label, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setMetodoPago(id)
                        setError('')
                        setPagoRechazado(false)
                      }}
                      className={`rounded-2xl border p-4 text-left transition ${
                        metodoPago === id
                          ? 'border-[#83AEC3] bg-[#EAF4F8]'
                          : 'border-[#E5D9CC] bg-white hover:bg-[#FFFCF7]'
                      }`}
                    >
                      <Icon size={23} className="mb-3 text-[#83AEC3]" />
                      <span className="text-sm font-semibold text-[#624D3F]">
                        {label}
                      </span>
                    </button>
                  ))}
                </div>

                {metodoPago === 'tarjeta' && (
                  <div className="space-y-5">
                    <div>
                      <label className={labelClass}>{t.holder} *</label>
                      <input
                        value={titular}
                        onChange={(e) => setTitular(e.target.value)}
                        maxLength={80}
                        placeholder="NOMBRE APELLIDO"
                        autoComplete="off"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>{t.cardNumber} *</label>
                      <div className="flex items-center gap-3 rounded-2xl border border-[#E5D9CC] bg-white px-5 focus-within:border-[#83AEC3]">
                        <CreditCard size={19} className="shrink-0 text-[#83AEC3]" />
                        <input
                          value={numeroTarjeta}
                          onChange={(e) => setNumeroTarjeta(e.target.value.replace(/[^\d ]/g, '').slice(0, 23))}
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder="4242 4242 4242 4242"
                          className="w-full bg-transparent py-4 text-sm tracking-wider text-[#624D3F] outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>{t.expiry} *</label>
                        <input
                          value={vencimiento}
                          onChange={(e) => {
                            let value = e.target.value.replace(/\D/g, '').slice(0, 4)
                            if (value.length > 2) {
                              value = `${value.slice(0, 2)}/${value.slice(2)}`
                            }
                            setVencimiento(value)
                          }}
                          placeholder="MM/AA"
                          autoComplete="off"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>{t.securityCode} *</label>
                        <input
                          value={cvv}
                          onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                          inputMode="numeric"
                          placeholder="123"
                          autoComplete="off"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {metodoPago === 'pse' && (
                  <div className="rounded-3xl border border-[#EAE2D8] bg-[#F8F5F0] p-6">
                    <h3 className="font-semibold text-[#624D3F]">{t.bank}</h3>
                    <select
                      value={banco}
                      onChange={(e) => setBanco(e.target.value)}
                      className="mt-4 w-full rounded-2xl border border-[#E5D9CC] bg-white px-5 py-4 text-sm text-[#624D3F] outline-none focus:border-[#83AEC3]"
                    >
                      <option value="">{t.selectBank}</option>
                      <option value="bancolombia">Bancolombia</option>
                      <option value="davivienda">Davivienda</option>
                      <option value="banco_bogota">Banco de Bogotá</option>
                      <option value="bbva">BBVA</option>
                      <option value="nequi">Nequi</option>
                    </select>
                  </div>
                )}

                {metodoPago === 'transferencia' && (
                  <div className="rounded-3xl border border-[#EAE2D8] bg-[#F8F5F0] p-6">
                    <div className="flex items-start gap-3">
                      <Building2 className="mt-1 shrink-0 text-[#83AEC3]" size={23} />
                      <div>
                        <h3 className="font-semibold text-[#624D3F]">
                          {t.transfer}
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-[#927F70]">
                          {isEnglish
                            ? 'Confirm your selected payment method to continue.'
                            : 'Confirma tu método de pago para continuar.'}
                        </p>
                      </div>
                    </div>

                    <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl bg-white p-4 text-sm text-[#624D3F]">
                      <input
                        type="checkbox"
                        checked={confirmacionTransferencia}
                        onChange={(e) => setConfirmacionTransferencia(e.target.checked)}
                        className="mt-1 accent-[#83AEC3]"
                      />
                      <span>{t.transferConfirm}</span>
                    </label>
                  </div>
                )}

                {pagoRechazado && (
                  <div className="mt-6 flex items-start gap-3 rounded-2xl bg-red-50 p-4 text-red-700">
                    <AlertCircle size={20} className="mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold">{t.rejectedTitle}</p>
                      <p className="mt-1 text-sm leading-6">{t.rejectedMessage}</p>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="mt-6 flex items-start gap-2 rounded-2xl bg-red-50 p-4 text-sm text-red-600">
                    <AlertCircle size={18} className="mt-0.5 shrink-0" />
                    {error}
                  </div>
                )}

                <div className="mt-6 flex items-start gap-3 rounded-2xl bg-[#EAF4F8] p-4 text-xs leading-5 text-[#927F70]">
                  <ShieldCheck size={19} className="shrink-0 text-[#83AEC3]" />
                  <p>{t.secure}</p>
                </div>

                <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => {
                      setEtapa('entrega')
                      setError('')
                      setPagoRechazado(false)
                    }}
                    disabled={loading}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[#D8C8B8] px-7 py-4 font-semibold text-[#624D3F] transition hover:bg-[#FFFCF7] disabled:opacity-50"
                  >
                    <ArrowLeft size={18} />
                    {t.deliveryStep}
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex flex-[2] items-center justify-center gap-2 rounded-full bg-[#A9D0E3] px-7 py-4 font-semibold text-[#594A40] transition hover:bg-[#91BDD3] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {loading ? (
                      <>
                        <LoaderCircle size={19} className="animate-spin" />
                        {t.processing}
                      </>
                    ) : (
                      <>
                        <LockKeyhole size={18} />
                        {t.pay}
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            <div className="flex items-center gap-4 rounded-3xl border border-[#E5EDF0] bg-[#F2F8FA] p-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#83AEC3]">
                <ShieldCheck size={23} />
              </div>
              <div>
                <p className="font-semibold text-[#624D3F]">
                  {isEnglish ? 'Secure checkout' : 'Compra segura'}
                </p>
                <p className="mt-1 text-sm text-[#927F70]">
                  {isEnglish
                    ? 'Your order details are protected.'
                    : 'La información de tu pedido está protegida.'}
                </p>
              </div>
            </div>
          </div>

          <aside className="overflow-hidden rounded-[2rem] border border-[#EAE2D8] bg-white shadow-sm lg:sticky lg:top-8">
            <div className="bg-[#F3EBDF] px-6 py-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#83AEC3]">
                  <ClipboardCheck size={22} />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-[#624D3F]">
                    {t.summary}
                  </h2>
                  <p className="mt-1 text-xs text-[#927F70]">
                    {totalItems} {t.products.toLowerCase()}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="mb-7 space-y-5">
                {cart.map((product) => (
                  <div key={product.id} className="flex items-center gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#F5F1EB]">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Package size={24} className="text-[#B5A69A]" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#624D3F]">
                        {product.name}
                      </p>
                      <p className="mt-1 text-xs text-[#927F70]">
                        {t.quantity}: {product.quantity}
                      </p>
                    </div>

                    <p className="text-sm font-semibold text-[#624D3F]">
                      {formatCOP(Number(product.price) * Number(product.quantity))}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-4 border-t border-dashed border-[#E5DCCF] pt-6 text-sm">
                <div className="flex justify-between text-[#927F70]">
                  <span>{t.products} ({totalItems})</span>
                  <span>{totalItems}</span>
                </div>

                <div className="flex justify-between text-[#927F70]">
                  <span>{t.subtotal}</span>
                  <span>{formatCOP(totalPrice)}</span>
                </div>

                <div className="flex justify-between text-[#927F70]">
                  <span className="flex items-center gap-2">
                    <Truck size={16} />
                    {t.shipping}
                  </span>
                  <span className={costoEnvio === 0 ? 'font-semibold text-[#648B70]' : ''}>
                    {costoEnvio === 0 ? t.free : formatCOP(costoEnvio)}
                  </span>
                </div>

                <div className="border-t border-dashed border-[#E5DCCF] pt-5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#624D3F]">{t.total}</span>
                    <span className="text-2xl font-bold text-[#624D3F]">
                      {formatCOP(totalFinal)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-7 rounded-2xl bg-[#F2F8FA] p-4">
                <p className="text-xs leading-5 text-[#927F70]">
                  <Truck size={15} className="mr-1 inline text-[#83AEC3]" />
                  {t.shippingNote}
                </p>
              </div>

              {etapa === 'pago' && (
                <div className="mt-5 rounded-2xl border border-[#EEE8E0] bg-[#FFFCF7] p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#83AEC3]">
                    {t.address}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#624D3F]">
                    {direccion}
                  </p>
                  <p className="mt-1 text-sm text-[#927F70]">
                    {ciudad}, {departamento}
                  </p>
                  <p className="mt-2 text-sm text-[#927F70]">{telefono}</p>
                </div>
              )}

              <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#A99A8C]">
                <LockKeyhole size={14} />
                Dreamy Beauty
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}

export default Checkout
