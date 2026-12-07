
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  LayoutDashboard,
  ClipboardList,
  UserRound,
  Store,
  LogOut,
  Menu,
  X,
  Search,
  RefreshCw,
  Package,
  Clock,
  CheckCircle2,
  Truck,
  ChevronDown,
  ChevronUp,
  MapPin,
  Phone,
  Mail,
  CalendarDays,
  ShoppingBag,
  AlertCircle,
  MessageCircle,
  Send,
  MessageSquare,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
).replace(/\/$/, '')

const ESTADOS = [
  'pendiente',
  'confirmado',
  'enviado',
  'entregado',
  'cancelado',
]

const obtenerToken = (token) =>
  token ||
  localStorage.getItem('token') ||
  localStorage.getItem('access_token') ||
  ''

const formatoPrecio = (valor) =>
  Number(valor || 0).toLocaleString('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  })

const colorEstado = (estado) => {
  const colores = {
    pendiente: 'bg-[#FFF3DF] text-[#A77A35]',
    confirmado: 'bg-[#EAF2F5] text-[#66889B]',
    enviado: 'bg-[#F0EAF8] text-[#8065A5]',
    entregado: 'bg-[#EDF7EF] text-[#477B55]',
    cancelado: 'bg-[#FFF0EE] text-[#A6534B]',
  }

  return colores[(estado || '').toLowerCase()] ||
    'bg-[#F4F0EC] text-[#806E61]'
}

export default function EmployeeDashboard() {
  const navigate = useNavigate()
  const { user, token, logout } = useAuth()
  const { language } = useLanguage()

  const en = language === 'en'
  const t = (es, ingles) => en ? ingles : es

  const traducirEstado = (estado) => {
    const estados = {
      pendiente: t('Pendiente', 'Pending'),
      confirmado: t('Confirmado', 'Confirmed'),
      enviado: t('Enviado', 'Shipped'),
      entregado: t('Entregado', 'Delivered'),
      cancelado: t('Cancelado', 'Cancelled'),
      abierta: t('Abierta', 'Open'),
      cerrada: t('Cerrada', 'Closed'),
    }

    return estados[(estado || '').toLowerCase()] || estado || ''
  }

  const formatoFecha = (fecha) => {
    if (!fecha) return t('Fecha no disponible', 'Date unavailable')

    const fechaValida = new Date(fecha)

    if (Number.isNaN(fechaValida.getTime())) {
      return t('Fecha no disponible', 'Date unavailable')
    }

    return fechaValida.toLocaleString(en ? 'en-CO' : 'es-CO', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  const nombreCompleto = (usuario) =>
    `${usuario?.nombre || ''} ${usuario?.apellido || ''}`.trim() ||
    t('Cliente sin nombre', 'Customer without a name')

  const [seccion, setSeccion] = useState('inicio')
  const [menuAbierto, setMenuAbierto] = useState(false)

  // PEDIDOS
  const [pedidos, setPedidos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [actualizando, setActualizando] = useState(false)

  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('todos')
  const [pedidoExpandido, setPedidoExpandido] = useState(null)
  const [pedidoProcesando, setPedidoProcesando] = useState(null)

  // MENSAJES
  const [conversaciones, setConversaciones] = useState([])
  const [conversacionSeleccionada, setConversacionSeleccionada] = useState(null)
  const [cargandoConversaciones, setCargandoConversaciones] = useState(false)
  const [cargandoChat, setCargandoChat] = useState(false)
  const [respuesta, setRespuesta] = useState('')
  const [enviandoMensaje, setEnviandoMensaje] = useState(false)


const peticion = useCallback(
  async (ruta, opciones = {}) => {
    const respuesta = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${obtenerToken(token)}`,
        ...(opciones.headers || {}),
      },
    })

    if (!respuesta.ok) {
      let detalle = t(
        'No fue posible completar la solicitud.',
        'The request could not be completed.'
      )

      try {
        const datos = await respuesta.json()

        if (respuesta.status === 403) {
          detalle = t(
            'No tienes este permiso habilitado. Contacta al administrador si necesitas acceso.',
            'You do not have this permission enabled. Contact the administrator if you need access.'
          )
        } else {
          detalle = datos.detail || detalle
        }
      } catch {
        if (respuesta.status === 403) {
          detalle = t(
            'No tienes este permiso habilitado. Contacta al administrador si necesitas acceso.',
            'You do not have this permission enabled. Contact the administrator if you need access.'
          )
        }
      }

      throw new Error(
        typeof detalle === 'string'
          ? detalle
          : t(
              'Ocurrió un error al procesar la solicitud.',
              'An error occurred while processing the request.'
            )
      )
    }

    if (respuesta.status === 204) return null

    return respuesta.json()
  },
  [token, en]
)


  // ------------------------------------
  // PEDIDOS
  // ------------------------------------

  const cargarPedidos = useCallback(async (mostrarCarga = true) => {
    if (mostrarCarga) setCargando(true)

    setError('')

    try {
      const datos = await peticion('/pedidos/')
      setPedidos(Array.isArray(datos) ? datos : [])
    } catch (err) {
      setError(
        err.message ||
        t('No fue posible cargar los pedidos.', 'Could not load orders.')
      )
    } finally {
      setCargando(false)
      setActualizando(false)
    }
  }, [peticion, en])

  useEffect(() => {
    cargarPedidos()
  }, [cargarPedidos])

  const actualizarEstado = async (pedidoId, nuevoEstado) => {
    setPedidoProcesando(pedidoId)
    setMensaje('')
    setError('')

    try {
      const pedidoActual = pedidos.find(
        (pedido) => pedido.id === pedidoId
      )

      if (!pedidoActual) {
        throw new Error(t('No se encontró el pedido.', 'Order not found.'))
      }

      if (
        pedidoActual.estado === 'cancelado' &&
        nuevoEstado !== 'cancelado'
      ) {
        throw new Error(
          t(
            'No se puede modificar el estado de un pedido cancelado.',
            'The status of a cancelled order cannot be changed.'
          )
        )
      }

      await peticion(`/pedidos/${pedidoId}/estado`, {
        method: 'PATCH',
        body: JSON.stringify({ estado: nuevoEstado }),
      })

      setPedidos((actuales) =>
        actuales.map((pedido) =>
          pedido.id === pedidoId
            ? { ...pedido, estado: nuevoEstado }
            : pedido
        )
      )

      setMensaje(
        t(
          `El pedido #${pedidoId} ahora está ${traducirEstado(nuevoEstado)}.`,
          `Order #${pedidoId} is now ${traducirEstado(nuevoEstado)}.`
        )
      )
    } catch (err) {
      setError(
        err.message ||
        t('No fue posible actualizar el pedido.', 'Could not update the order.')
      )
    } finally {
      setPedidoProcesando(null)
    }
  }

  const pedidosFiltrados = useMemo(() => {
    const termino = busqueda.toLowerCase().trim()

    return pedidos.filter((pedido) => {
      const cliente = `${pedido.usuario?.nombre || ''} ${pedido.usuario?.apellido || ''}`.toLowerCase()
      const correo = (pedido.usuario?.correo || '').toLowerCase()
      const telefono = String(pedido.usuario?.telefono || '')
      const numero = String(pedido.id)

      const coincideBusqueda =
        !termino ||
        numero.includes(termino) ||
        cliente.includes(termino) ||
        correo.includes(termino) ||
        telefono.includes(termino)

      const coincideEstado =
        filtroEstado === 'todos' ||
        pedido.estado === filtroEstado

      return coincideBusqueda && coincideEstado
    })
  }, [pedidos, busqueda, filtroEstado])

  const estadisticas = useMemo(() => ({
    total: pedidos.length,
    pendientes: pedidos.filter(
      (pedido) => pedido.estado === 'pendiente'
    ).length,
    confirmados: pedidos.filter(
      (pedido) => pedido.estado === 'confirmado'
    ).length,
    enviados: pedidos.filter(
      (pedido) => pedido.estado === 'enviado'
    ).length,
    entregados: pedidos.filter(
      (pedido) => pedido.estado === 'entregado'
    ).length,
  }), [pedidos])

  // ------------------------------------
  // CONVERSACIONES Y MENSAJES
  // ------------------------------------

  const cargarConversaciones = useCallback(async (mostrarCarga = true) => {
    if (mostrarCarga) setCargandoConversaciones(true)

    try {
      const datos = await peticion('/conversaciones/')

      const lista = Array.isArray(datos) ? datos : []
      setConversaciones(lista)

      if (conversacionSeleccionada?.id) {
        const actualizada = lista.find(
          (item) => item.id === conversacionSeleccionada.id
        )

        if (actualizada) {
          setConversacionSeleccionada(actualizada)
        }
      }
    } catch (err) {
      setError(
        err.message ||
        t('No fue posible cargar las conversaciones.', 'Could not load conversations.')
      )
    } finally {
      setCargandoConversaciones(false)
    }
  }, [peticion, conversacionSeleccionada?.id, en])

  const abrirConversacion = async (conversacion) => {
    setConversacionSeleccionada(conversacion)
    setCargandoChat(true)
    setError('')

    try {
      const datos = await peticion(
        `/conversaciones/${conversacion.id}`
      )

      setConversacionSeleccionada(datos)
    } catch (err) {
      setError(
        err.message ||
        t('No fue posible abrir la conversación.', 'Could not open the conversation.')
      )
    } finally {
      setCargandoChat(false)
    }
  }

  const enviarRespuesta = async (e) => {
    e.preventDefault()

    const contenido = respuesta.trim()

    if (!contenido || !conversacionSeleccionada) return

    setEnviandoMensaje(true)
    setError('')
    setMensaje('')

    try {
      const datos = await peticion(
        `/conversaciones/${conversacionSeleccionada.id}/mensajes`,
        {
          method: 'POST',
          body: JSON.stringify({ contenido }),
        }
      )

      setConversacionSeleccionada(datos)
      setRespuesta('')
      setMensaje(
        t(
          'Tu respuesta fue enviada correctamente.',
          'Your reply was sent successfully.'
        )
      )

      await cargarConversaciones(false)
    } catch (err) {
      setError(
        err.message ||
        t('No fue posible enviar la respuesta.', 'Could not send the reply.')
      )
    } finally {
      setEnviandoMensaje(false)
    }
  }

  useEffect(() => {
    if (seccion === 'mensajes') {
      cargarConversaciones()
    }
  }, [seccion, cargarConversaciones])

  useEffect(() => {
    if (seccion !== 'mensajes') return

    const intervalo = setInterval(() => {
      cargarConversaciones(false)
    }, 8000)

    return () => clearInterval(intervalo)
  }, [seccion, cargarConversaciones])

  // ------------------------------------
  // NAVEGACIÓN
  // ------------------------------------

  const cerrarSesion = () => {
    logout()
    navigate('/login')
  }

  const cambiarSeccion = (nuevaSeccion) => {
    setSeccion(nuevaSeccion)
    setMensaje('')
    setError('')
    setMenuAbierto(false)
  }

  const opcionesMenu = [
    {
      id: 'inicio',
      nombre: t('Inicio', 'Home'),
      icono: LayoutDashboard,
    },
    {
      id: 'pedidos',
      nombre: t('Gestión de pedidos', 'Order management'),
      icono: ClipboardList,
    },
    {
      id: 'mensajes',
      nombre: t('Mensajes', 'Messages'),
      icono: MessageCircle,
    },
  ]

  const nombreEmpleado =
    `${user?.name || ''} ${user?.lastName || ''}`.trim() ||
    t('Empleado', 'Employee')

  const rolEmpleado = {
    empleado: t('Empleado', 'Employee'),
    administrador: t('Administrador', 'Administrator'),
    cliente: t('Cliente', 'Customer'),
  }[user?.role] || user?.role || t('Empleado', 'Employee')

  const renderEstadistica = (
    titulo,
    cantidad,
    Icono,
    fondo,
    color
  ) => (
    <div className="rounded-2xl border border-[#EEE5DC] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-[#928176]">{titulo}</p>
          <p className="mt-2 text-3xl font-bold text-[#493A32]">
            {cantidad}
          </p>
        </div>

        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${fondo} ${color}`}>
          <Icono size={23} />
        </div>
      </div>
    </div>
  )

  const tituloSeccion = {
    inicio: t('Panel de empleado', 'Employee dashboard'),
    pedidos: t('Gestión de pedidos', 'Order management'),
    mensajes: t('Mensajes de clientes', 'Customer messages'),
  }

  return (
    <div className="min-h-screen bg-[#F8F6F2] text-[#493A32]">
      <div className="flex min-h-screen">

        {menuAbierto && (
          <button
            type="button"
            aria-label={t('Cerrar menú', 'Close menu')}
            onClick={() => setMenuAbierto(false)}
            className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          />
        )}

        {/* MENÚ LATERAL */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[#E8E0D7] bg-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:self-start ${
            menuAbierto ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex h-20 items-center justify-between border-b border-[#F0EBE6] px-6">
            <div>
              <h1 className="text-xl font-bold tracking-wide text-[#493A32]">
                Dreamy Beauty
              </h1>
              <p className="text-xs text-[#9B8D82]">
                {t('Panel de empleado', 'Employee dashboard')}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setMenuAbierto(false)}
              className="rounded-lg p-2 text-[#806E61] hover:bg-[#F9F6F2] lg:hidden"
              aria-label={t('Cerrar menú', 'Close menu')}
            >
              <X size={20} />
            </button>
          </div>

          <div className="border-b border-[#F0EBE6] px-6 py-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF3F8] text-[#648BA2]">
              <UserRound size={27} />
            </div>

            <h2 className="mt-3 font-semibold text-[#493A32]">
              {nombreEmpleado}
            </h2>

            <p className="mt-1 break-all text-xs text-[#9B8D82]">
              {user?.email}
            </p>

            <span className="mt-3 inline-block rounded-full bg-[#EAF3F8] px-3 py-1 text-xs font-medium capitalize text-[#648BA2]">
              {rolEmpleado}
            </span>
          </div>

          <nav className="flex-1 space-y-2 overflow-y-auto p-4">
            <p className="px-4 pb-2 pt-2 text-xs font-semibold uppercase tracking-wider text-[#B0A398]">
              {t('Menú principal', 'Main menu')}
            </p>

            {opcionesMenu.map((opcion) => {
              const Icono = opcion.icono
              const activo = seccion === opcion.id

              return (
                <button
                  key={opcion.id}
                  type="button"
                  onClick={() => cambiarSeccion(opcion.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
                    activo
                      ? 'bg-[#EAF3F8] font-semibold text-[#5C7D91]'
                      : 'text-[#806E61] hover:bg-[#F9F6F2]'
                  }`}
                >
                  <Icono size={19} />
                  {opcion.nombre}

                  {opcion.id === 'mensajes' && conversaciones.length > 0 && (
                    <span className="ml-auto rounded-full bg-[#EAF3F8] px-2 py-0.5 text-xs font-semibold text-[#5C7D91]">
                      {conversaciones.length}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          <div className="border-t border-[#F0EBE6] p-4">
            <button
              type="button"
              onClick={cerrarSesion}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-[#B47770] transition hover:bg-[#FFF3F1]"
            >
              <LogOut size={19} />
              {t('Cerrar sesión', 'Log out')}
            </button>
          </div>
        </aside>

        {/* CONTENIDO */}
        <div className="flex min-h-screen min-w-0 flex-1 flex-col">

          <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#E8E0D7] bg-white/95 px-4 backdrop-blur md:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMenuAbierto(true)}
                className="rounded-xl p-2 text-[#806E61] transition hover:bg-[#F9F6F2] lg:hidden"
                aria-label={t('Abrir menú', 'Open menu')}
              >
                <Menu size={22} />
              </button>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9B8D82]">
                  DREAMY BEAUTY
                </p>

                <h1 className="text-lg font-bold text-[#493A32] md:text-xl">
                  {tituloSeccion[seccion]}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (seccion === 'mensajes') {
                    cargarConversaciones()
                  } else {
                    setActualizando(true)
                    cargarPedidos(false)
                  }
                }}
                disabled={actualizando || cargando || cargandoConversaciones}
                className="flex items-center gap-2 rounded-xl border border-[#E8DED3] px-3 py-2 text-sm font-semibold text-[#806E61] transition hover:bg-[#F9F6F2] disabled:opacity-50 md:px-4"
              >
                <RefreshCw
                  size={17}
                  className={
                    actualizando || cargandoConversaciones
                      ? 'animate-spin'
                      : ''
                  }
                />
                <span className="hidden sm:inline">{t('Actualizar', 'Refresh')}</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/catalogo')}
                className="flex items-center gap-2 rounded-xl bg-[#EAF3F8] px-3 py-2 text-sm font-semibold text-[#5C7D91] transition hover:bg-[#DCEBF2] md:px-4"
              >
                <Store size={17} />
                <span className="hidden sm:inline">{t('Visitar tienda', 'Visit store')}</span>
                <span className="sm:hidden">{t('Tienda', 'Store')}</span>
              </button>
            </div>
          </header>

          <main className="min-w-0 flex-1 p-4 md:p-8">
            <div className="mx-auto max-w-7xl">

              {mensaje && (
                <div className="mb-6 flex items-center gap-3 rounded-xl bg-[#EDF7EF] px-4 py-3 text-sm text-[#477B55]">
                  <CheckCircle2 size={19} />
                  {mensaje}
                  <button
                    type="button"
                    onClick={() => setMensaje('')}
                    className="ml-auto"
                    aria-label={t('Cerrar mensaje', 'Close message')}
                  >
                    <X size={17} />
                  </button>
                </div>
              )}

              {error && (
                <div className="mb-6 flex items-center gap-3 rounded-xl bg-[#FFF0EE] px-4 py-3 text-sm text-[#A6534B]">
                  <AlertCircle size={19} />
                  <span>{error}</span>
                  <button
                    type="button"
                    onClick={() => setError('')}
                    className="ml-auto"
                    aria-label={t('Cerrar error', 'Close error')}
                  >
                    <X size={17} />
                  </button>
                </div>
              )}

              {/* INICIO */}
              {seccion === 'inicio' && (
                <>
                  <div className="mb-8">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A38C7D]">
                      {t('ESPACIO DE TRABAJO', 'WORKSPACE')}
                    </p>

                    <h2 className="mt-2 text-2xl font-semibold text-[#5C4638] md:text-3xl">
                      {t('¡Hola', 'Hello')}, {user?.name || t('empleado', 'employee')}!
                    </h2>

                    <p className="mt-2 text-sm text-[#9B897D]">
                      {t(
                        'Aquí puedes consultar y gestionar los pedidos de la tienda.',
                        'Here you can view and manage store orders.'
                      )}
                    </p>
                  </div>

                  {cargando ? (
                    <div className="rounded-2xl border border-[#EEE5DC] bg-white p-10 text-center text-sm text-[#927F72]">
                      {t('Cargando información de los pedidos...', 'Loading order information...')}
                    </div>
                  ) : (
                    <>
                      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {renderEstadistica(
                          t('Total de pedidos', 'Total orders'),
                          estadisticas.total,
                          Package,
                          'bg-[#EAF3F8]',
                          'text-[#648BA2]'
                        )}

                        {renderEstadistica(
                          t('Pendientes', 'Pending'),
                          estadisticas.pendientes,
                          Clock,
                          'bg-[#FFF3DF]',
                          'text-[#A77A35]'
                        )}

                        {renderEstadistica(
                          t('Confirmados', 'Confirmed'),
                          estadisticas.confirmados,
                          ClipboardList,
                          'bg-[#EAF2F5]',
                          'text-[#66889B]'
                        )}

                        {renderEstadistica(
                          t('Enviados', 'Shipped'),
                          estadisticas.enviados,
                          Truck,
                          'bg-[#F0EAF8]',
                          'text-[#8065A5]'
                        )}

                        {renderEstadistica(
                          t('Entregados', 'Delivered'),
                          estadisticas.entregados,
                          CheckCircle2,
                          'bg-[#EDF7EF]',
                          'text-[#477B55]'
                        )}
                      </div>

                      <section className="mt-8 rounded-2xl border border-[#EEE5DC] bg-white p-5 shadow-sm md:p-7">
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <h3 className="text-lg font-semibold text-[#5C4638]">
                              {t('Pedidos recientes', 'Recent orders')}
                            </h3>

                            <p className="mt-1 text-sm text-[#9B897D]">
                              {t(
                                'Los últimos pedidos registrados en la tienda.',
                                'The latest orders registered in the store.'
                              )}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => cambiarSeccion('pedidos')}
                            className="text-sm font-semibold text-[#66889B] hover:text-[#425F70]"
                          >
                            {t('Ver todos', 'View all')}
                          </button>
                        </div>

                        {pedidos.length === 0 ? (
                          <p className="rounded-xl bg-[#FDFBF7] p-6 text-center text-sm text-[#9B897D]">
                            {t('Todavía no hay pedidos registrados.', 'There are no orders yet.')}
                          </p>
                        ) : (
                          <div className="space-y-3">
                            {[...pedidos]
                              .sort(
                                (a, b) =>
                                  new Date(b.fecha_creacion || 0) -
                                  new Date(a.fecha_creacion || 0)
                              )
                              .slice(0, 5)
                              .map((pedido) => (
                                <div
                                  key={pedido.id}
                                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F0E9E2] p-4"
                                >
                                  <div>
                                    <p className="font-semibold text-[#5C4638]">
                                      {t('Pedido', 'Order')} #{pedido.id}
                                    </p>

                                    <p className="mt-1 text-sm text-[#9B897D]">
                                      {nombreCompleto(pedido.usuario)}
                                    </p>

                                    <p className="mt-1 text-xs text-[#A99A8F]">
                                      {formatoFecha(pedido.fecha_creacion)}
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-3">
                                    <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${colorEstado(pedido.estado)}`}>
                                      {traducirEstado(pedido.estado)}
                                    </span>

                                    <span className="font-semibold text-[#5C4638]">
                                      {formatoPrecio(pedido.total)}
                                    </span>
                                  </div>
                                </div>
                              ))}
                          </div>
                        )}
                      </section>
                    </>
                  )}
                </>
              )}

              {/* GESTIÓN DE PEDIDOS */}
              {seccion === 'pedidos' && (
                <>
                  <div className="mb-7">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A38C7D]">
                      {t('ATENCIÓN Y SEGUIMIENTO', 'CUSTOMER CARE AND TRACKING')}
                    </p>

                    <h2 className="mt-2 text-2xl font-semibold text-[#5C4638]">
                      {t('Gestión de pedidos', 'Order management')}
                    </h2>

                    <p className="mt-1 text-sm text-[#9B897D]">
                      {t(
                        'Consulta los pedidos, revisa la información de los clientes y actualiza su estado.',
                        'View orders, review customer information and update their status.'
                      )}
                    </p>
                  </div>

                  <div className="mb-6 grid gap-3 md:grid-cols-[1fr_220px]">
                    <div className="relative">
                      <Search
                        size={19}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A99A8F]"
                      />

                      <input
                        type="text"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        placeholder={t(
                          'Buscar por pedido, cliente, correo o teléfono...',
                          'Search by order, customer, email or phone...'
                        )}
                        className="w-full rounded-xl border border-[#E8DED3] bg-white py-3 pl-11 pr-4 text-sm text-[#5C4638] outline-none transition focus:border-[#A9C8D8] focus:ring-2 focus:ring-[#DCEBF2]"
                      />
                    </div>

                    <select
                      value={filtroEstado}
                      onChange={(e) => setFiltroEstado(e.target.value)}
                      className="w-full rounded-xl border border-[#E8DED3] bg-white px-4 py-3 text-sm text-[#806E61] outline-none focus:border-[#A9C8D8]"
                    >
                      <option value="todos">{t('Todos los estados', 'All statuses')}</option>
                      {ESTADOS.map((estado) => (
                        <option key={estado} value={estado}>
                          {traducirEstado(estado)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-4 flex items-center justify-between">
                    <p className="text-sm text-[#927F72]">
                      {pedidosFiltrados.length} {t('pedido(s) encontrado(s)', 'order(s) found')}
                    </p>
                  </div>

                  {cargando ? (
                    <div className="rounded-2xl border border-[#EEE5DC] bg-white p-10 text-center text-sm text-[#927F72]">
                      {t('Cargando pedidos...', 'Loading orders...')}
                    </div>
                  ) : pedidosFiltrados.length === 0 ? (
                    <div className="rounded-2xl border border-[#EEE5DC] bg-white p-10 text-center">
                      <ShoppingBag
                        size={35}
                        className="mx-auto text-[#B7A99E]"
                      />

                      <h3 className="mt-4 font-semibold text-[#5C4638]">
                        {t('No se encontraron pedidos', 'No orders found')}
                      </h3>

                      <p className="mt-1 text-sm text-[#9B897D]">
                        {t(
                          'Prueba con otra búsqueda o cambia el filtro.',
                          'Try another search or change the filter.'
                        )}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {pedidosFiltrados.map((pedido) => {
                        const expandido = pedidoExpandido === pedido.id
                        const cliente = pedido.usuario || {}

                        return (
                          <article
                            key={pedido.id}
                            className="overflow-hidden rounded-2xl border border-[#EEE5DC] bg-white shadow-sm"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-3">
                                  <h3 className="font-semibold text-[#5C4638]">
                                    {t('Pedido', 'Order')} #{pedido.id}
                                  </h3>

                                  <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${colorEstado(pedido.estado)}`}>
                                    {traducirEstado(pedido.estado)}
                                  </span>
                                </div>

                                <p className="mt-2 text-sm text-[#806E61]">
                                  {nombreCompleto(cliente)}
                                </p>

                                <p className="mt-1 text-xs text-[#A99A8F]">
                                  {formatoFecha(pedido.fecha_creacion)}
                                </p>
                              </div>

                              <div className="flex items-center gap-4">
                                <div className="text-right">
                                  <p className="text-xs text-[#9B897D]">
                                    {t('Total', 'Total')}
                                  </p>

                                  <p className="mt-1 font-bold text-[#5C4638]">
                                    {formatoPrecio(pedido.total)}
                                  </p>
                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    setPedidoExpandido(
                                      expandido ? null : pedido.id
                                    )
                                  }
                                  className="flex items-center gap-2 rounded-xl bg-[#EAF3F8] px-4 py-3 text-sm font-semibold text-[#5C7D91] transition hover:bg-[#DCEBF2]"
                                >
                                  <span className="hidden sm:inline">
                                    {expandido ? t('Ocultar', 'Hide') : t('Ver detalles', 'View details')}
                                  </span>

                                  {expandido ? (
                                    <ChevronUp size={18} />
                                  ) : (
                                    <ChevronDown size={18} />
                                  )}
                                </button>
                              </div>
                            </div>

                            {expandido && (
                              <div className="space-y-6 border-t border-[#F0E9E2] bg-[#FFFEFC] p-5">

                                <section>
                                  <h4 className="mb-4 text-sm font-semibold text-[#5C4638]">
                                    {t('Información del cliente', 'Customer information')}
                                  </h4>

                                  <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="flex items-start gap-3">
                                      <UserRound size={18} className="mt-0.5 text-[#789BAE]" />
                                      <div>
                                        <p className="text-xs text-[#9B897D]">{t('Nombre completo', 'Full name')}</p>
                                        <p className="mt-1 text-sm font-medium text-[#5C4638]">
                                          {nombreCompleto(cliente)}
                                        </p>
                                      </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                      <Mail size={18} className="mt-0.5 text-[#789BAE]" />
                                      <div className="min-w-0">
                                        <p className="text-xs text-[#9B897D]">{t('Correo electrónico', 'Email address')}</p>
                                        <p className="mt-1 break-all text-sm font-medium text-[#5C4638]">
                                          {cliente.correo || t('No disponible', 'Unavailable')}
                                        </p>
                                      </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                      <Phone size={18} className="mt-0.5 text-[#789BAE]" />
                                      <div>
                                        <p className="text-xs text-[#9B897D]">{t('Teléfono', 'Phone')}</p>
                                        <p className="mt-1 text-sm font-medium text-[#5C4638]">
                                          {cliente.telefono || t('No disponible', 'Unavailable')}
                                        </p>
                                      </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                      <MapPin size={18} className="mt-0.5 text-[#789BAE]" />
                                      <div>
                                        <p className="text-xs text-[#9B897D]">{t('Dirección de entrega', 'Delivery address')}</p>
                                        <p className="mt-1 text-sm font-medium text-[#5C4638]">
                                          {cliente.direccion || t('No disponible', 'Unavailable')}
                                        </p>
                                      </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                      <CalendarDays size={18} className="mt-0.5 text-[#789BAE]" />
                                      <div>
                                        <p className="text-xs text-[#9B897D]">{t('Fecha del pedido', 'Order date')}</p>
                                        <p className="mt-1 text-sm font-medium text-[#5C4638]">
                                          {formatoFecha(pedido.fecha_creacion)}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                </section>

                                <section className="border-t border-[#F0E9E2] pt-5">
                                  <h4 className="mb-4 text-sm font-semibold text-[#5C4638]">
                                    {t('Productos del pedido', 'Order products')}
                                  </h4>

                                  <div className="space-y-4">
                                    {(pedido.detalles || []).map((detalle) => (
                                      <div
                                        key={detalle.id}
                                        className="flex flex-wrap items-center gap-4"
                                      >
                                        {detalle.imagen ? (
                                          <img
                                            src={detalle.imagen}
                                            alt={detalle.nombre_producto}
                                            className="h-16 w-16 rounded-xl border border-[#EEE5DC] bg-[#FDFBF7] object-cover"
                                          />
                                        ) : (
                                          <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-[#EAF2F5] text-[#789BAE]">
                                            <ShoppingBag size={23} />
                                          </div>
                                        )}

                                        <div className="min-w-0 flex-1">
                                          <h5 className="text-sm font-medium text-[#5C4638]">
                                            {detalle.nombre_producto}
                                          </h5>

                                          <p className="mt-1 text-xs text-[#9B897D]">
                                            {detalle.categoria || t('Producto', 'Product')}
                                          </p>

                                          <p className="mt-1 text-xs text-[#806E61]">
                                            {detalle.cantidad} × {formatoPrecio(detalle.precio_unitario)}
                                          </p>
                                        </div>

                                        <p className="text-sm font-semibold text-[#5C4638]">
                                          {formatoPrecio(detalle.subtotal)}
                                        </p>
                                      </div>
                                    ))}
                                  </div>

                                  <div className="mt-5 flex justify-between border-t border-[#F0E9E2] pt-4">
                                    <span className="text-sm font-medium text-[#806E61]">
                                      {t('Total del pedido', 'Order total')}
                                    </span>

                                    <span className="font-bold text-[#5C4638]">
                                      {formatoPrecio(pedido.total)}
                                    </span>
                                  </div>
                                </section>

                                <section className="border-t border-[#F0E9E2] pt-5">
                                  <h4 className="mb-3 text-sm font-semibold text-[#5C4638]">
                                    {t('Actualizar estado del pedido', 'Update order status')}
                                  </h4>

                                  {pedido.estado === 'cancelado' ? (
                                    <p className="rounded-xl bg-[#FFF0EE] p-4 text-sm text-[#A6534B]">
                                      {t(
                                        'Este pedido fue cancelado y ya no se puede modificar.',
                                        'This order was cancelled and can no longer be modified.'
                                      )}
                                    </p>
                                  ) : (
                                    <div className="flex flex-wrap items-center gap-3">
                                      <select
                                        value={pedido.estado}
                                        disabled={pedidoProcesando === pedido.id}
                                        onChange={(e) =>
                                          actualizarEstado(
                                            pedido.id,
                                            e.target.value
                                          )
                                        }
                                        className="min-w-0 flex-1 rounded-xl border border-[#E8DED3] bg-white px-4 py-3 text-sm text-[#5C4638] outline-none focus:border-[#A9C8D8] disabled:opacity-50"
                                      >
                                        {ESTADOS.filter(
                                          (estado) => estado !== 'cancelado' ||
                                            pedido.estado === 'cancelado'
                                        ).map((estado) => (
                                          <option key={estado} value={estado}>
                                            {traducirEstado(estado)}
                                          </option>
                                        ))}
                                      </select>

                                      {pedidoProcesando === pedido.id && (
                                        <span className="text-xs text-[#927F72]">
                                          {t('Actualizando...', 'Updating...')}
                                        </span>
                                      )}
                                    </div>
                                  )}

                                  <p className="mt-2 text-xs text-[#A99A8F]">
                                    {t(
                                      'El cambio se guardará en la base de datos.',
                                      'The change will be saved to the database.'
                                    )}
                                  </p>
                                </section>
                              </div>
                            )}
                          </article>
                        )
                      })}
                    </div>
                  )}
                </>
              )}

              {/* MENSAJES */}
              {seccion === 'mensajes' && (
                <>
                  <div className="mb-7">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A38C7D]">
                      {t('ATENCIÓN AL CLIENTE', 'CUSTOMER SUPPORT')}
                    </p>

                    <h2 className="mt-2 text-2xl font-semibold text-[#5C4638]">
                      {t('Mensajes de clientes', 'Customer messages')}
                    </h2>

                    <p className="mt-1 text-sm text-[#9B897D]">
                      {t(
                        'Consulta las conversaciones y responde las dudas de los clientes.',
                        'View conversations and answer customer questions.'
                      )}
                    </p>
                  </div>

                  {cargandoConversaciones ? (
                    <div className="rounded-2xl border border-[#EEE5DC] bg-white p-10 text-center text-sm text-[#927F72]">
                      {t('Cargando conversaciones...', 'Loading conversations...')}
                    </div>
                  ) : conversaciones.length === 0 ? (
                    <div className="rounded-2xl border border-[#EEE5DC] bg-white px-6 py-16 text-center shadow-sm">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF3F8] text-[#648BA2]">
                        <MessageSquare size={30} />
                      </div>

                      <h3 className="mt-5 font-semibold text-[#5C4638]">
                        {t('No hay conversaciones todavía', 'No conversations yet')}
                      </h3>

                      <p className="mx-auto mt-2 max-w-md text-sm text-[#9B897D]">
                        {t(
                          'Cuando un cliente envíe un mensaje desde la tienda, su conversación aparecerá aquí.',
                          'When a customer sends a message from the store, their conversation will appear here.'
                        )}
                      </p>
                    </div>
                  ) : (
                    <div className="grid min-h-[580px] overflow-hidden rounded-2xl border border-[#EEE5DC] bg-white shadow-sm lg:grid-cols-[320px_1fr]">

                      {/* LISTA DE CONVERSACIONES */}
                      <aside className="border-b border-[#EEE5DC] lg:border-b-0 lg:border-r">
                        <div className="border-b border-[#F0E9E2] p-5">
                          <h3 className="font-semibold text-[#5C4638]">
                            {t('Conversaciones', 'Conversations')}
                          </h3>

                          <p className="mt-1 text-xs text-[#9B897D]">
                            {conversaciones.length} {t('conversación(es)', 'conversation(s)')}
                          </p>
                        </div>

                        <div className="max-h-[400px] overflow-y-auto lg:max-h-[650px]">
                          {conversaciones.map((conversacion) => {
                            const activa =
                              conversacionSeleccionada?.id === conversacion.id

                            const ultimoMensaje =
                              conversacion.mensajes?.[
                                conversacion.mensajes.length - 1
                              ]

                            return (
                              <button
                                key={conversacion.id}
                                type="button"
                                onClick={() => abrirConversacion(conversacion)}
                                className={`w-full border-b border-[#F5F0EB] p-5 text-left transition hover:bg-[#FDFBF8] ${
                                  activa ? 'bg-[#EAF3F8]' : 'bg-white'
                                }`}
                              >
                                <div className="flex items-start gap-3">
                                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F3EDE7] text-[#806E61]">
                                    <UserRound size={21} />
                                  </div>

                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                      <p className="truncate text-sm font-semibold text-[#5C4638]">
                                        {nombreCompleto(conversacion.cliente)}
                                      </p>

                                      <span className="shrink-0 text-[10px] text-[#A99A8F]">
                                        #{conversacion.id}
                                      </span>
                                    </div>

                                    <p className="mt-1 truncate text-xs text-[#9B897D]">
                                      {ultimoMensaje?.contenido ||
                                        t('Conversación sin mensajes', 'Conversation without messages')}
                                    </p>

                                    <div className="mt-2 flex items-center justify-between">
                                      <span className={`rounded-full px-2 py-1 text-[10px] font-semibold capitalize ${
                                        conversacion.estado === 'abierta'
                                          ? 'bg-[#EDF7EF] text-[#477B55]'
                                          : 'bg-[#F4F0EC] text-[#806E61]'
                                      }`}>
                                        {traducirEstado(conversacion.estado)}
                                      </span>

                                      <span className="text-[10px] text-[#A99A8F]">
                                        {ultimoMensaje
                                          ? formatoFecha(ultimoMensaje.fecha_creacion)
                                          : formatoFecha(conversacion.fecha_creacion)}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </button>
                            )
                          })}
                        </div>
                      </aside>

                      {/* CHAT */}
                      <section className="flex min-h-[580px] min-w-0 flex-col">
                        {!conversacionSeleccionada ? (
                          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF3F8] text-[#648BA2]">
                              <MessageCircle size={30} />
                            </div>

                            <h3 className="mt-5 font-semibold text-[#5C4638]">
                              {t('Selecciona una conversación', 'Select a conversation')}
                            </h3>

                            <p className="mt-2 text-sm text-[#9B897D]">
                              {t(
                                'Aquí podrás leer y responder los mensajes de los clientes.',
                                'Here you can read and reply to customer messages.'
                              )}
                            </p>
                          </div>
                        ) : (
                          <>
                            {/* CABECERA DEL CHAT */}
                            <div className="flex items-center gap-3 border-b border-[#F0E9E2] p-5">
                              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EAF3F8] text-[#648BA2]">
                                <UserRound size={22} />
                              </div>

                              <div className="min-w-0 flex-1">
                                <h3 className="truncate font-semibold text-[#5C4638]">
                                  {nombreCompleto(conversacionSeleccionada.cliente)}
                                </h3>

                                <p className="truncate text-xs text-[#9B897D]">
                                  {conversacionSeleccionada.cliente?.correo}
                                </p>
                              </div>

                              <span className="rounded-full bg-[#EAF3F8] px-3 py-1 text-xs font-semibold text-[#5C7D91]">
                                {t('Conversación', 'Conversation')} #{conversacionSeleccionada.id}
                              </span>
                            </div>

                            {/* HISTORIAL */}
                            <div className="flex-1 space-y-4 overflow-y-auto bg-[#FDFBF8] p-5">
                              {cargandoChat ? (
                                <p className="py-10 text-center text-sm text-[#9B897D]">
                                  {t('Cargando mensajes...', 'Loading messages...')}
                                </p>
                              ) : !conversacionSeleccionada.mensajes?.length ? (
                                <div className="py-12 text-center">
                                  <MessageCircle
                                    size={30}
                                    className="mx-auto text-[#B7A99E]"
                                  />

                                  <p className="mt-3 text-sm text-[#9B897D]">
                                    {t(
                                      'Esta conversación todavía no tiene mensajes.',
                                      'This conversation has no messages yet.'
                                    )}
                                  </p>
                                </div>
                              ) : (
                                conversacionSeleccionada.mensajes.map((item) => {
                                  const esEmpleado =
                                    Number(item.remitente_id) === Number(user?.id)

                                  return (
                                    <div
                                      key={item.id}
                                      className={`flex ${
                                        esEmpleado ? 'justify-end' : 'justify-start'
                                      }`}
                                    >
                                      <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm sm:max-w-[75%] ${
                                        esEmpleado
                                          ? 'rounded-br-sm bg-[#EAF3F8] text-[#496779]'
                                          : 'rounded-bl-sm border border-[#EEE5DC] bg-white text-[#5C4638]'
                                      }`}>
                                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide opacity-70">
                                          {esEmpleado
                                            ? t('Tú · Empleado', 'You · Employee')
                                            : `${item.remitente?.nombre || t('Cliente', 'Customer')} · ${t('Cliente', 'Customer')}`}
                                        </p>

                                        <p className="whitespace-pre-wrap break-words text-sm">
                                          {item.contenido}
                                        </p>

                                        <p className="mt-2 text-right text-[10px] opacity-60">
                                          {formatoFecha(item.fecha_creacion)}
                                        </p>
                                      </div>
                                    </div>
                                  )
                                })
                              )}
                            </div>

                            {/* FORMULARIO DE RESPUESTA */}
                            <form
                              onSubmit={enviarRespuesta}
                              className="border-t border-[#F0E9E2] bg-white p-4 sm:p-5"
                            >
                              <label
                                htmlFor="respuesta-mensaje"
                                className="mb-2 block text-xs font-semibold text-[#806E61]"
                              >
                                {t('Escribe tu respuesta', 'Write your reply')}
                              </label>

                              <div className="flex items-end gap-3">
                                <textarea
                                  id="respuesta-mensaje"
                                  value={respuesta}
                                  onChange={(e) => setRespuesta(e.target.value)}
                                  placeholder={t(
                                    'Escribe un mensaje para el cliente...',
                                    'Write a message to the customer...'
                                  )}
                                  rows={2}
                                  maxLength={3000}
                                  className="min-h-[55px] flex-1 resize-y rounded-xl border border-[#E8DED3] bg-[#FDFBF8] px-4 py-3 text-sm text-[#5C4638] outline-none transition placeholder:text-[#B5A69A] focus:border-[#A9C8D8] focus:ring-2 focus:ring-[#DCEBF2]"
                                />

                                <button
                                  type="submit"
                                  disabled={!respuesta.trim() || enviandoMensaje}
                                  className="flex h-[55px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#789BAE] px-4 text-sm font-semibold text-white transition hover:bg-[#5C7D91] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {enviandoMensaje ? (
                                    <RefreshCw size={18} className="animate-spin" />
                                  ) : (
                                    <Send size={18} />
                                  )}

                                  <span className="hidden sm:inline">
                                    {enviandoMensaje ? t('Enviando...', 'Sending...') : t('Enviar', 'Send')}
                                  </span>
                                </button>
                              </div>

                              <p className="mt-2 text-right text-[10px] text-[#A99A8F]">
                                {respuesta.length}/3000 {t('caracteres', 'characters')}
                              </p>
                            </form>
                          </>
                        )}
                      </section>
                    </div>
                  )}
                </>
              )}

            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
