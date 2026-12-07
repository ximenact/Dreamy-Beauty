
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  UserRound,
  Package,
  BriefcaseBusiness,
  LogOut,
  Save,
  ShoppingBag,
  Pencil,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Menu,
  X,
  Store,
  MessageCircle,
  Send,
  ArrowLeft,
  Plus,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'

import {
  crearConversacion,
  obtenerMisConversaciones,
  obtenerConversacion,
  enviarMensaje,
} from '../services/api'

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
).replace(/\/$/, '')

export default function CustomerDashboard() {
  const { user, token, logout, updateProfile } = useAuth()
  const { language } = useLanguage()
  const en = language === 'en'
  const navigate = useNavigate()

  const [seccion, setSeccion] = useState('perfil')
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [editando, setEditando] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState(null)

  const [pedidos, setPedidos] = useState([])
  const [cargandoPedidos, setCargandoPedidos] = useState(false)
  const [errorPedidos, setErrorPedidos] = useState('')
  const [pedidoExpandido, setPedidoExpandido] = useState(null)

  const [solicitudesServicios, setSolicitudesServicios] = useState([])
  const [cargandoServicios, setCargandoServicios] = useState(false)
  const [errorServicios, setErrorServicios] = useState('')

  const [conversaciones, setConversaciones] = useState([])
  const [conversacionActiva, setConversacionActiva] = useState(null)
  const [textoMensaje, setTextoMensaje] = useState('')
  const [cargandoChat, setCargandoChat] = useState(false)
  const [enviandoMensaje, setEnviandoMensaje] = useState(false)
  const [errorChat, setErrorChat] = useState('')

  const [formulario, setFormulario] = useState({
    name: '',
    lastName: '',
    documentType: '',
    documentNumber: '',
    address: '',
    phone: '',
    email: '',
  })

  const t = (es, english) => en ? english : es

  useEffect(() => {
    if (user) {
      setFormulario({
        name: user.name || '',
        lastName: user.lastName || '',
        documentType: user.documentType || '',
        documentNumber: user.documentNumber || '',
        address: user.address || '',
        phone: user.phone || '',
        email: user.email || '',
      })
    }
  }, [user])

  const cargarPedidos = async () => {
    if (!token) {
      setErrorPedidos(t(
        'No se encontró tu sesión. Cierra sesión e inicia nuevamente.',
        'Your session was not found. Please log out and log in again.'
      ))
      return
    }

    setCargandoPedidos(true)
    setErrorPedidos('')

    try {
      const respuesta = await fetch(`${API_URL}/pedidos/mis-pedidos`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      const datos = await respuesta.json().catch(() => null)

      if (!respuesta.ok) {
        throw new Error(datos?.detail || t(
          'No fue posible cargar tus pedidos.',
          'Unable to load your orders.'
        ))
      }

      setPedidos(Array.isArray(datos) ? datos : [])
    } catch (error) {
      setErrorPedidos(error.message || t(
        'Ocurrió un error al consultar tus pedidos.',
        'An error occurred while loading your orders.'
      ))
    } finally {
      setCargandoPedidos(false)
    }
  }

  useEffect(() => {
    if (seccion === 'pedidos') cargarPedidos()
  }, [seccion, token])

  const cargarSolicitudesServicios = async () => {
    if (!token) {
      setErrorServicios(t(
        'No se encontró tu sesión. Cierra sesión e inicia nuevamente.',
        'Your session was not found. Please log out and log in again.'
      ))
      return
    }

    setCargandoServicios(true)
    setErrorServicios('')

    try {
      const respuesta = await fetch(`${API_URL}/servicios/solicitudes/mias`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      const datos = await respuesta.json().catch(() => null)

      if (!respuesta.ok) {
        throw new Error(datos?.detail || t(
          'No fue posible cargar tus solicitudes de servicios.',
          'Unable to load your service requests.'
        ))
      }

      setSolicitudesServicios(Array.isArray(datos) ? datos : [])
    } catch (error) {
      setErrorServicios(error.message || t(
        'Ocurrió un error al consultar tus solicitudes.',
        'An error occurred while loading your requests.'
      ))
    } finally {
      setCargandoServicios(false)
    }
  }

  useEffect(() => {
    if (seccion === 'servicios') cargarSolicitudesServicios()
  }, [seccion, token])

  const cargarConversaciones = async () => {
    if (!token) return

    try {
      const datos = await obtenerMisConversaciones(token)
      setConversaciones(Array.isArray(datos) ? datos : [])
    } catch (error) {
      setErrorChat(error.message || t(
        'No fue posible cargar las conversaciones.',
        'Unable to load conversations.'
      ))
    }
  }

  useEffect(() => {
    if (seccion === 'mensajes') cargarConversaciones()
  }, [seccion, token])

  useEffect(() => {
    if (seccion !== 'mensajes') return

    const intervalo = setInterval(() => {
      cargarConversaciones()

      if (conversacionActiva?.id) {
        obtenerConversacion(token, conversacionActiva.id)
          .then(setConversacionActiva)
          .catch(() => {})
      }
    }, 4000)

    return () => clearInterval(intervalo)
  }, [seccion, token, conversacionActiva?.id])

  const iniciarConversacion = async () => {
    setErrorChat('')
    setCargandoChat(true)

    try {
      const nueva = await crearConversacion(token)

      setConversaciones((anteriores) => [
        nueva,
        ...anteriores.filter((item) => item.id !== nueva.id),
      ])

      setConversacionActiva(nueva)
      setTextoMensaje('')
    } catch (error) {
      setErrorChat(error.message || t(
        'No fue posible iniciar la conversación.',
        'Unable to start the conversation.'
      ))
    } finally {
      setCargandoChat(false)
    }
  }

  const abrirConversacion = async (id) => {
    setCargandoChat(true)
    setErrorChat('')

    try {
      const datos = await obtenerConversacion(token, id)
      setConversacionActiva(datos)
    } catch (error) {
      setErrorChat(error.message || t(
        'No fue posible abrir la conversación.',
        'Unable to open the conversation.'
      ))
    } finally {
      setCargandoChat(false)
    }
  }

  const mandarMensaje = async (e) => {
    e.preventDefault()

    const contenido = textoMensaje.trim()

    if (!contenido || !token || enviandoMensaje) return

    setEnviandoMensaje(true)
    setErrorChat('')

    try {
      let conversacion = conversacionActiva

      if (!conversacion) {
        conversacion = await crearConversacion(token)
      }

      const actualizada = await enviarMensaje(
        token,
        conversacion.id,
        contenido
      )

      setConversacionActiva(actualizada)
      setTextoMensaje('')

      await cargarConversaciones()
    } catch (error) {
      setErrorChat(error.message || t(
        'No fue posible enviar el mensaje.',
        'Unable to send the message.'
      ))
    } finally {
      setEnviandoMensaje(false)
    }
  }

  const cambiarCampo = (e) => {
    const { name, value } = e.target

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value,
    }))
  }

  const cancelarEdicion = () => {
    setFormulario({
      name: user?.name || '',
      lastName: user?.lastName || '',
      documentType: user?.documentType || '',
      documentNumber: user?.documentNumber || '',
      address: user?.address || '',
      phone: user?.phone || '',
      email: user?.email || '',
    })

    setEditando(false)
    setMensaje(null)
  }

  const guardarCambios = async (e) => {
    e.preventDefault()

    setGuardando(true)
    setMensaje(null)

    const resultado = await updateProfile(formulario)

    setGuardando(false)

    if (resultado.success) {
      setEditando(false)
      setMensaje({
        tipo: 'exito',
        texto: resultado.message,
      })
    } else {
      setMensaje({
        tipo: 'error',
        texto: resultado.message,
      })
    }
  }

  const cerrarSesion = () => {
    logout()
    navigate('/login')
  }

  const cambiarDetalles = (pedidoId) => {
    setPedidoExpandido((actual) =>
      actual === pedidoId ? null : pedidoId
    )
  }

  const nombreCompleto = `${user?.name || ''} ${user?.lastName || ''}`.trim()

  const inputClass = `w-full rounded-xl border border-[#E8DED3] bg-white px-4 py-3 text-sm text-[#5C4638] outline-none transition focus:border-[#A9C8D8] focus:ring-2 focus:ring-[#DCEBF2] ${
    !editando ? 'bg-[#F9F7F3] text-[#8A7A70]' : ''
  }`

  const formatoPrecio = (valor) =>
    Number(valor || 0).toLocaleString(en ? 'en-CO' : 'es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    })

  const formatoFecha = (fecha) => {
    if (!fecha) return t('Fecha no disponible', 'Date unavailable')

    const fechaValida = new Date(fecha)

    if (Number.isNaN(fechaValida.getTime())) {
      return t('Fecha no disponible', 'Date unavailable')
    }

    return fechaValida.toLocaleDateString(en ? 'en-CO' : 'es-CO', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  const formatoHora = (fecha) => {
    if (!fecha) return ''

    const fechaValida = new Date(fecha)

    if (Number.isNaN(fechaValida.getTime())) return ''

    return fechaValida.toLocaleTimeString(en ? 'en-CO' : 'es-CO', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const traducirEstado = (estado) => {
    const estados = {
      pendiente: t('Pendiente', 'Pending'),
      confirmado: t('Confirmado', 'Confirmed'),
      completado: t('Completado', 'Completed'),
      enviado: t('Enviado', 'Shipped'),
      entregado: t('Entregado', 'Delivered'),
      cancelado: t('Cancelado', 'Cancelled'),
      abierta: t('Abierta', 'Open'),
      cerrada: t('Cerrada', 'Closed'),
    }

    return estados[(estado || '').toLowerCase()] || estado
  }

  const colorEstado = (estado) => {
    const estados = {
      pendiente: 'bg-[#FFF3DF] text-[#A77A35]',
      confirmado: 'bg-[#EAF2F5] text-[#66889B]',
      completado: 'bg-[#EDF7EF] text-[#477B55]',
      enviado: 'bg-[#F0EAF8] text-[#8065A5]',
      entregado: 'bg-[#EDF7EF] text-[#477B55]',
      cancelado: 'bg-[#FFF0EE] text-[#A6534B]',
    }

    return estados[(estado || '').toLowerCase()] || 'bg-[#F4F0EC] text-[#806E61]'
  }

  return (
    <div className="min-h-screen bg-[#f8f6f2] text-[#493a32]">
      <div className="flex min-h-screen">

        {menuAbierto && (
          <button
            type="button"
            aria-label={t('Cerrar menú', 'Close menu')}
            onClick={() => setMenuAbierto(false)}
            className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          />
        )}

        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[#e8e0d7] bg-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:self-start ${
            menuAbierto ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex h-20 items-center justify-between border-b border-[#f0ebe6] px-6">
            <div>
              <h1 className="text-xl font-bold tracking-wide text-[#493a32]">
                Dreamy Beauty
              </h1>
              <p className="text-xs text-[#9b8d82]">
                {t('Panel de cliente', 'Customer dashboard')}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setMenuAbierto(false)}
              className="rounded-lg p-2 text-[#806e61] hover:bg-[#f9f6f2] lg:hidden"
              aria-label={t('Cerrar menú', 'Close menu')}
            >
              <X size={20} />
            </button>
          </div>

          <div className="border-b border-[#f0ebe6] px-6 py-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#eaf3f8] text-[#648ba2]">
              <UserRound size={27} />
            </div>

            <h2 className="mt-3 font-semibold text-[#493a32]">
              {nombreCompleto || t('Mi cuenta', 'My account')}
            </h2>

            <p className="mt-1 break-all text-xs text-[#9b8d82]">
              {user?.email}
            </p>

            <span className="mt-3 inline-block rounded-full bg-[#eaf3f8] px-3 py-1 text-xs font-medium capitalize text-[#648ba2]">
              {t('Cliente', 'Customer')}
            </span>
          </div>

          <nav className="flex-1 space-y-2 overflow-y-auto p-4">
            <p className="px-4 pb-2 pt-2 text-xs font-semibold uppercase tracking-wider text-[#b0a398]">
              {t('Mi espacio', 'My space')}
            </p>

            <button
              type="button"
              onClick={() => {
                setSeccion('perfil')
                setMensaje(null)
                setMenuAbierto(false)
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
                seccion === 'perfil'
                  ? 'bg-[#eaf3f8] font-semibold text-[#5c7d91]'
                  : 'text-[#806e61] hover:bg-[#f9f6f2]'
              }`}
            >
              <UserRound size={19} />
              {t('Mi perfil', 'My profile')}
            </button>

            <button
              type="button"
              onClick={() => {
                setSeccion('pedidos')
                setMensaje(null)
                setMenuAbierto(false)
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
                seccion === 'pedidos'
                  ? 'bg-[#eaf3f8] font-semibold text-[#5c7d91]'
                  : 'text-[#806e61] hover:bg-[#f9f6f2]'
              }`}
            >
              <Package size={19} />
              {t('Mis pedidos', 'My orders')}
            </button>

            <button
              type="button"
              onClick={() => {
                setSeccion('servicios')
                setMenuAbierto(false)
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
                seccion === 'servicios'
                  ? 'bg-[#eaf3f8] font-semibold text-[#5c7d91]'
                  : 'text-[#806e61] hover:bg-[#f9f6f2]'
              }`}
            >
              <BriefcaseBusiness size={19} />
              {t('Mis servicios', 'My services')}
            </button>

            <button
              type="button"
              onClick={() => {
                setSeccion('mensajes')
                setMenuAbierto(false)
                setErrorChat('')
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
                seccion === 'mensajes'
                  ? 'bg-[#eaf3f8] font-semibold text-[#5c7d91]'
                  : 'text-[#806e61] hover:bg-[#f9f6f2]'
              }`}
            >
              <MessageCircle size={19} />
              {t('Atención al cliente', 'Customer support')}
            </button>

            <button
              type="button"
              onClick={() => {
                navigate('/catalogo')
                setMenuAbierto(false)
              }}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-[#806e61] transition hover:bg-[#f9f6f2]"
            >
              <Store size={19} />
              {t('Visitar tienda', 'Visit store')}
            </button>
          </nav>

          <div className="border-t border-[#f0ebe6] p-4">
            <button
              type="button"
              onClick={cerrarSesion}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-[#b47770] transition hover:bg-[#fff3f1]"
            >
              <LogOut size={19} />
              {t('Cerrar sesión', 'Log out')}
            </button>
          </div>
        </aside>

        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#e8e0d7] bg-white/95 px-4 backdrop-blur md:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMenuAbierto(true)}
                className="rounded-xl p-2 text-[#806e61] transition hover:bg-[#f9f6f2] lg:hidden"
                aria-label={t('Abrir menú', 'Open menu')}
              >
                <Menu size={22} />
              </button>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9b8d82]">
                  DREAMY BEAUTY
                </p>

                <h1 className="text-lg font-bold text-[#493a32] md:text-xl">
                  {seccion === 'pedidos'
                    ? t('Mis pedidos', 'My orders')
                    : seccion === 'servicios'
                      ? t('Mis servicios', 'My services')
                      : seccion === 'mensajes'
                        ? t('Atención al cliente', 'Customer support')
                        : t('Mi cuenta', 'My account')}
                </h1>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/catalogo')}
              className="flex items-center gap-2 rounded-xl bg-[#eaf3f8] px-3 py-2 text-sm font-semibold text-[#5c7d91] transition hover:bg-[#dcebf2] md:px-4 md:py-3"
            >
              <Store size={17} />
              <span className="hidden sm:inline">{t('Visitar tienda', 'Visit store')}</span>
              <span className="sm:hidden">{t('Tienda', 'Store')}</span>
            </button>
          </header>

          <main className="min-w-0 flex-1 p-4 md:p-8">
            <div className="mx-auto max-w-7xl">

              {/* PERFIL */}
              {seccion === 'perfil' && (
                <>
                  <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A38C7D]">
                        {t('INFORMACIÓN PERSONAL', 'PERSONAL INFORMATION')}
                      </p>

                      <h2 className="mt-2 text-2xl font-semibold text-[#5C4638]">
                        {t('Mi perfil', 'My profile')}
                      </h2>

                      <p className="mt-1 text-sm text-[#9B897D]">
                        {t(
                          'Consulta y administra los datos de tu cuenta.',
                          'View and manage your account information.'
                        )}
                      </p>
                    </div>

                    {!editando && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditando(true)
                          setMensaje(null)
                        }}
                        className="flex items-center gap-2 rounded-xl bg-[#E8F1F5] px-4 py-3 text-sm font-semibold text-[#5C7D91] transition hover:bg-[#DCEBF2]"
                      >
                        <Pencil size={17} />
                        {t('Editar perfil', 'Edit profile')}
                      </button>
                    )}
                  </div>

                  {mensaje && (
                    <div
                      className={`mb-6 rounded-xl px-4 py-3 text-sm ${
                        mensaje.tipo === 'exito'
                          ? 'bg-[#EDF7EF] text-[#477B55]'
                          : 'bg-[#FFF0EE] text-[#A6534B]'
                      }`}
                    >
                      {mensaje.texto}
                    </div>
                  )}

                  <form onSubmit={guardarCambios}>
                    <div className="grid gap-5 sm:grid-cols-2">
                      {[
                        [t('Nombre', 'First name'), 'name', 'text'],
                        [t('Apellido', 'Last name'), 'lastName', 'text'],
                        [t('Número de documento', 'Document number'), 'documentNumber', 'text'],
                        [t('Correo electrónico', 'Email address'), 'email', 'email'],
                        [t('Teléfono', 'Phone number'), 'phone', 'tel'],
                      ].map(([label, name, type]) => (
                        <div key={name}>
                          <label className="mb-2 block text-sm font-medium text-[#6B5546]">
                            {label}
                          </label>

                          <input
                            type={type}
                            name={name}
                            value={formulario[name]}
                            onChange={cambiarCampo}
                            disabled={!editando}
                            required
                            maxLength={
                              name === 'name' || name === 'lastName' ? 50
                                : name === 'email' ? 100
                                  : name === 'phone' ? 15
                                    : 20
                            }
                            className={inputClass}
                          />
                        </div>
                      ))}

                      <div>
                        <label className="mb-2 block text-sm font-medium text-[#6B5546]">
                          {t('Tipo de documento', 'Document type')}
                        </label>

                        <select
                          name="documentType"
                          value={formulario.documentType}
                          onChange={cambiarCampo}
                          disabled={!editando}
                          required
                          className={inputClass}
                        >
                          <option value="">{t('Selecciona una opción', 'Select an option')}</option>
                          <option value="CC">{t('Cédula de ciudadanía', 'Citizenship ID')}</option>
                          <option value="TI">{t('Tarjeta de identidad', 'Identity card')}</option>
                          <option value="CE">{t('Cédula de extranjería', 'Foreigner ID')}</option>
                          <option value="Pasaporte">{t('Pasaporte', 'Passport')}</option>
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-2 block text-sm font-medium text-[#6B5546]">
                          {t('Dirección', 'Address')}
                        </label>

                        <input
                          type="text"
                          name="address"
                          value={formulario.address}
                          onChange={cambiarCampo}
                          disabled={!editando}
                          required
                          maxLength={120}
                          className={inputClass}
                        />
                      </div>
                    </div>

                    {editando && (
                      <div className="mt-8 flex flex-wrap justify-end gap-3">
                        <button
                          type="button"
                          onClick={cancelarEdicion}
                          disabled={guardando}
                          className="rounded-xl border border-[#E8DED3] px-5 py-3 text-sm font-medium text-[#806E61] transition hover:bg-[#F9F6F2] disabled:opacity-50"
                        >
                          {t('Cancelar', 'Cancel')}
                        </button>

                        <button
                          type="submit"
                          disabled={guardando}
                          className="flex items-center gap-2 rounded-xl bg-[#A9C8D8] px-5 py-3 text-sm font-semibold text-[#425F70] transition hover:bg-[#94B9CC] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <Save size={17} />
                          {guardando
                            ? t('Guardando...', 'Saving...')
                            : t('Guardar cambios', 'Save changes')}
                        </button>
                      </div>
                    )}
                  </form>
                </>
              )}

              {/* PEDIDOS */}
              {seccion === 'pedidos' && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A38C7D]">
                        {t('HISTORIAL DE COMPRAS', 'PURCHASE HISTORY')}
                      </p>

                      <h2 className="mt-2 text-2xl font-semibold text-[#5C4638]">
                        {t('Mis pedidos', 'My orders')}
                      </h2>

                      <p className="mt-1 text-sm text-[#9B897D]">
                        {t(
                          'Consulta tus compras y el estado de cada pedido.',
                          'View your purchases and the status of each order.'
                        )}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={cargarPedidos}
                      disabled={cargandoPedidos}
                      className="flex items-center gap-2 rounded-xl bg-[#EAF2F5] px-4 py-3 text-sm font-semibold text-[#5C7D91] transition hover:bg-[#DCEBF2] disabled:opacity-50"
                    >
                      <RefreshCw size={16} className={cargandoPedidos ? 'animate-spin' : ''} />
                      {t('Actualizar', 'Refresh')}
                    </button>
                  </div>

                  {cargandoPedidos && (
                    <div className="py-16 text-center">
                      <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#DCEBF2] border-t-[#789BAE]" />
                      <p className="mt-4 text-sm text-[#927F72]">
                        {t('Cargando tus pedidos...', 'Loading your orders...')}
                      </p>
                    </div>
                  )}

                  {!cargandoPedidos && errorPedidos && (
                    <div className="mt-8 rounded-2xl border border-[#F0D5D1] bg-[#FFF7F5] px-6 py-10 text-center">
                      <Package size={35} className="mx-auto text-[#B47770]" />

                      <h3 className="mt-4 font-semibold text-[#8E514B]">
                        {t('No pudimos cargar tus pedidos', 'We could not load your orders')}
                      </h3>

                      <p className="mt-2 text-sm text-[#A46D66]">
                        {errorPedidos}
                      </p>

                      <button
                        type="button"
                        onClick={cargarPedidos}
                        className="mt-5 rounded-xl bg-[#A9C8D8] px-5 py-3 text-sm font-semibold text-[#425F70] hover:bg-[#94B9CC]"
                      >
                        {t('Intentar nuevamente', 'Try again')}
                      </button>
                    </div>
                  )}

                  {!cargandoPedidos && !errorPedidos && pedidos.length === 0 && (
                    <div className="mt-8 rounded-2xl border border-dashed border-[#DCCFC3] bg-[#FDFBF7] px-6 py-12 text-center">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF2F5] text-[#789BAE]">
                        <Package size={30} />
                      </div>

                      <h3 className="mt-5 text-lg font-semibold text-[#5C4638]">
                        {t('Todavía no tienes pedidos', 'You have no orders yet')}
                      </h3>

                      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#927F72]">
                        {t(
                          'Cuando realices una compra, aparecerá aquí con sus productos, fecha, total y estado.',
                          'When you make a purchase, it will appear here with its products, date, total and status.'
                        )}
                      </p>

                      <button
                        type="button"
                        onClick={() => navigate('/catalogo')}
                        className="mt-6 rounded-xl bg-[#A9C8D8] px-5 py-3 text-sm font-semibold text-[#425F70] transition hover:bg-[#94B9CC]"
                      >
                        {t('Explorar catálogo', 'Explore catalog')}
                      </button>
                    </div>
                  )}

                  {!cargandoPedidos && !errorPedidos && pedidos.length > 0 && (
                    <div className="mt-8 space-y-4">
                      <p className="text-sm text-[#927F72]">
                        {t('Tienes', 'You have')} {pedidos.length}{' '}
                        {pedidos.length === 1
                          ? t('pedido registrado.', 'registered order.')
                          : t('pedidos registrados.', 'registered orders.')}
                      </p>

                      {pedidos.map((pedido) => {
                        const expandido = pedidoExpandido === pedido.id

                        const cantidadProductos = (pedido.detalles || []).reduce(
                          (total, detalle) => total + Number(detalle.cantidad || 0),
                          0
                        )

                        return (
                          <article
                            key={pedido.id}
                            className="overflow-hidden rounded-2xl border border-[#EEE5DC] bg-white transition"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                              <div>
                                <p className="text-xs text-[#A38C7D]">
                                  {t('PEDIDO', 'ORDER')} #{pedido.id}
                                </p>

                                <p className="mt-1 text-sm font-medium text-[#5C4638]">
                                  {formatoFecha(pedido.fecha_creacion)}
                                </p>

                                <p className="mt-1 text-xs text-[#927F72]">
                                  {cantidadProductos}{' '}
                                  {cantidadProductos === 1
                                    ? t('producto', 'product')
                                    : t('productos', 'products')}
                                </p>
                              </div>

                              <div className="text-right">
                                <span className={`inline-block rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${colorEstado(pedido.estado)}`}>
                                  {traducirEstado(pedido.estado)}
                                </span>

                                <p className="mt-2 text-base font-bold text-[#5C4638]">
                                  {formatoPrecio(pedido.total)}
                                </p>
                              </div>
                            </div>

                            <div className="flex justify-end border-t border-[#F0E9E2] bg-[#FDFBF7] px-5 py-3">
                              <button
                                type="button"
                                onClick={() => cambiarDetalles(pedido.id)}
                                className="flex items-center gap-2 text-sm font-semibold text-[#66889B] transition hover:text-[#425F70]"
                              >
                                {expandido ? (
                                  <>
                                    {t('Ocultar detalles', 'Hide details')}
                                    <ChevronUp size={18} />
                                  </>
                                ) : (
                                  <>
                                    {t('Ver detalles', 'View details')}
                                    <ChevronDown size={18} />
                                  </>
                                )}
                              </button>
                            </div>

                            {expandido && (
                              <div className="space-y-4 border-t border-[#F0E9E2] p-5">
                                <h4 className="text-sm font-semibold text-[#5C4638]">
                                  {t('Productos del pedido', 'Order products')}
                                </h4>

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
                                        {detalle.categoria}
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

                                <div className="flex justify-between border-t border-[#F0E9E2] pt-4">
                                  <span className="text-sm font-medium text-[#806E61]">
                                    {t('Total del pedido', 'Order total')}
                                  </span>

                                  <span className="font-bold text-[#5C4638]">
                                    {formatoPrecio(pedido.total)}
                                  </span>
                                </div>
                              </div>
                            )}
                          </article>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* MIS SERVICIOS */}
              {seccion === 'servicios' && (
                <div>
                  <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A38C7D]">
                        {t('SEGUIMIENTO DE SERVICIOS', 'SERVICE TRACKING')}
                      </p>

                      <h2 className="mt-2 text-2xl font-semibold text-[#5C4638]">
                        {t('Mis servicios solicitados', 'My requested services')}
                      </h2>

                      <p className="mt-1 text-sm text-[#9B897D]">
                        {t(
                          'Consulta tus solicitudes y revisa en qué estado se encuentran.',
                          'View your requests and check their current status.'
                        )}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={cargarSolicitudesServicios}
                      disabled={cargandoServicios}
                      className="flex items-center gap-2 rounded-xl bg-[#EAF2F5] px-4 py-3 text-sm font-semibold text-[#5C7D91] transition hover:bg-[#DCEBF2] disabled:opacity-50"
                    >
                      <RefreshCw size={16} className={cargandoServicios ? 'animate-spin' : ''} />
                      {t('Actualizar', 'Refresh')}
                    </button>
                  </div>

                  {cargandoServicios && (
                    <div className="py-16 text-center">
                      <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#DCEBF2] border-t-[#789BAE]" />
                      <p className="mt-4 text-sm text-[#927F72]">
                        {t('Cargando tus solicitudes...', 'Loading your requests...')}
                      </p>
                    </div>
                  )}

                  {!cargandoServicios && errorServicios && (
                    <div className="mt-8 rounded-2xl border border-[#F0D5D1] bg-[#FFF7F5] px-6 py-10 text-center">
                      <BriefcaseBusiness size={35} className="mx-auto text-[#B47770]" />

                      <h3 className="mt-4 font-semibold text-[#8E514B]">
                        {t('No pudimos cargar tus servicios', 'We could not load your services')}
                      </h3>

                      <p className="mt-2 text-sm text-[#A46D66]">
                        {errorServicios}
                      </p>

                      <button
                        type="button"
                        onClick={cargarSolicitudesServicios}
                        className="mt-5 rounded-xl bg-[#A9C8D8] px-5 py-3 text-sm font-semibold text-[#425F70] hover:bg-[#94B9CC]"
                      >
                        {t('Intentar nuevamente', 'Try again')}
                      </button>
                    </div>
                  )}

                  {!cargandoServicios && !errorServicios && solicitudesServicios.length === 0 && (
                    <div className="mt-8 rounded-2xl border border-dashed border-[#DCCFC3] bg-[#FDFBF7] px-6 py-12 text-center">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF2F5] text-[#789BAE]">
                        <BriefcaseBusiness size={30} />
                      </div>

                      <h3 className="mt-5 text-lg font-semibold text-[#5C4638]">
                        {t('Todavía no has solicitado servicios', 'You have not requested any services yet')}
                      </h3>

                      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#927F72]">
                        {t(
                          'Cuando solicites un servicio, podrás consultar aquí su fecha, horario y estado.',
                          'When you request a service, you can check its date, time and status here.'
                        )}
                      </p>

                      <button
                        type="button"
                        onClick={() => navigate('/servicios')}
                        className="mt-6 rounded-xl bg-[#A9C8D8] px-5 py-3 text-sm font-semibold text-[#425F70] transition hover:bg-[#94B9CC]"
                      >
                        {t('Explorar servicios', 'Explore services')}
                      </button>
                    </div>
                  )}

                  {!cargandoServicios && !errorServicios && solicitudesServicios.length > 0 && (
                    <div className="mt-8 space-y-4">
                      <p className="text-sm text-[#927F72]">
                        {t('Tienes', 'You have')} {solicitudesServicios.length}{' '}
                        {solicitudesServicios.length === 1
                          ? t('solicitud registrada.', 'registered request.')
                          : t('solicitudes registradas.', 'registered requests.')}
                      </p>

                      {solicitudesServicios.map((solicitud) => (
                        <article
                          key={solicitud.id}
                          className="overflow-hidden rounded-2xl border border-[#EEE5DC] bg-white"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-4 p-5">
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold uppercase tracking-wider text-[#A38C7D]">
                                {t('SOLICITUD', 'REQUEST')} #{solicitud.id}
                              </p>

                              <h3 className="mt-2 text-lg font-semibold text-[#5C4638]">
                                {solicitud.servicio?.nombre || t('Servicio', 'Service')}
                              </h3>

                              <p className="mt-1 text-xs text-[#9B897D]">
                                {t('Registrada el', 'Created on')} {formatoFecha(solicitud.fecha_creacion)}
                              </p>
                            </div>

                            <span className={`inline-block rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${colorEstado(solicitud.estado)}`}>
                              {traducirEstado(solicitud.estado)}
                            </span>
                          </div>

                          <div className="grid gap-4 border-t border-[#F0E9E2] bg-[#FDFBF7] p-5 sm:grid-cols-2">
                            <div>
                              <p className="text-xs font-medium text-[#9B897D]">
                                {t('Fecha preferida', 'Preferred date')}
                              </p>
                              <p className="mt-1 text-sm font-semibold text-[#5C4638]">
                                {solicitud.fecha_preferida || t('No especificada', 'Not specified')}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs font-medium text-[#9B897D]">
                                {t('Horario preferido', 'Preferred time')}
                              </p>
                              <p className="mt-1 text-sm font-semibold text-[#5C4638]">
                                {solicitud.horario_preferido || t('No especificado', 'Not specified')}
                              </p>
                            </div>

                            {solicitud.mensaje && (
                              <div className="sm:col-span-2">
                                <p className="text-xs font-medium text-[#9B897D]">
                                  {t('Tu mensaje', 'Your message')}
                                </p>
                                <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-[#6B5546]">
                                  {solicitud.mensaje}
                                </p>
                              </div>
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ATENCIÓN AL CLIENTE */}
              {seccion === 'mensajes' && (
                <div>
                  <div className="mb-7">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A38C7D]">
                      {t('ESTAMOS PARA AYUDARTE', 'WE ARE HERE TO HELP')}
                    </p>

                    <h2 className="mt-2 text-2xl font-semibold text-[#5C4638]">
                      {t('Atención al cliente', 'Customer support')}
                    </h2>

                    <p className="mt-1 text-sm text-[#9B897D]">
                      {t(
                        'Envíanos tus dudas y nuestro equipo te responderá por aquí.',
                        'Send us your questions and our team will reply here.'
                      )}
                    </p>
                  </div>

                  {errorChat && (
                    <div className="mb-5 rounded-xl bg-[#FFF0EE] px-4 py-3 text-sm text-[#A6534B]">
                      {errorChat}
                    </div>
                  )}

                  <div className="grid gap-5 lg:grid-cols-[320px_1fr]">

                    {/* LISTADO DE CONVERSACIONES */}
                    <div className="overflow-hidden rounded-2xl border border-[#EEE5DC] bg-white">
                      <div className="flex items-center justify-between border-b border-[#F0E9E2] p-5">
                        <div>
                          <h3 className="font-semibold text-[#5C4638]">
                            {t('Mis conversaciones', 'My conversations')}
                          </h3>
                          <p className="mt-1 text-xs text-[#9B897D]">
                            {t('Tus consultas con Dreamy Beauty', 'Your inquiries with Dreamy Beauty')}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={iniciarConversacion}
                          disabled={cargandoChat}
                          title={t('Nueva conversación', 'New conversation')}
                          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF2F5] text-[#66889B] transition hover:bg-[#DCEBF2] disabled:opacity-50"
                        >
                          <Plus size={20} />
                        </button>
                      </div>

                      <div className="max-h-[520px] overflow-y-auto">
                        {conversaciones.length === 0 ? (
                          <div className="px-5 py-12 text-center">
                            <MessageCircle size={35} className="mx-auto text-[#A9C8D8]" />

                            <p className="mt-4 text-sm font-medium text-[#5C4638]">
                              {t('Aún no tienes conversaciones', 'You have no conversations yet')}
                            </p>

                            <p className="mt-2 text-xs leading-5 text-[#9B897D]">
                              {t(
                                'Inicia una conversación si necesitas ayuda con tu compra.',
                                'Start a conversation if you need help with your purchase.'
                              )}
                            </p>

                            <button
                              type="button"
                              onClick={iniciarConversacion}
                              disabled={cargandoChat}
                              className="mt-5 rounded-xl bg-[#A9C8D8] px-4 py-3 text-sm font-semibold text-[#425F70] hover:bg-[#94B9CC] disabled:opacity-50"
                            >
                              {t('Envíanos un mensaje', 'Send us a message')}
                            </button>
                          </div>
                        ) : (
                          conversaciones.map((conversacion) => {
                            const ultimoMensaje = conversacion.mensajes?.[
                              conversacion.mensajes.length - 1
                            ]

                            return (
                              <button
                                type="button"
                                key={conversacion.id}
                                onClick={() => abrirConversacion(conversacion.id)}
                                className={`w-full border-b border-[#F5F0EA] p-5 text-left transition hover:bg-[#FDFBF7] ${
                                  conversacionActiva?.id === conversacion.id
                                    ? 'bg-[#EAF3F8]'
                                    : ''
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-sm font-semibold text-[#5C4638]">
                                    {t('Conversación', 'Conversation')} #{conversacion.id}
                                  </span>

                                  <span className={`rounded-full px-2 py-1 text-[10px] font-semibold capitalize ${
                                    conversacion.estado === 'cerrada'
                                      ? 'bg-[#F4F0EC] text-[#806E61]'
                                      : 'bg-[#EDF7EF] text-[#477B55]'
                                  }`}>
                                    {traducirEstado(conversacion.estado)}
                                  </span>
                                </div>

                                <p className="mt-2 truncate text-xs text-[#9B897D]">
                                  {ultimoMensaje?.contenido || t('Inicia tu conversación', 'Start your conversation')}
                                </p>

                                <p className="mt-2 text-[11px] text-[#B0A398]">
                                  {formatoFecha(conversacion.fecha_actualizacion)}
                                </p>
                              </button>
                            )
                          })
                        )}
                      </div>
                    </div>

                    {/* VENTANA DE CHAT */}
                    <div className="flex min-h-[520px] flex-col overflow-hidden rounded-2xl border border-[#EEE5DC] bg-white">

                      {!conversacionActiva ? (
                        <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
                          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#EAF2F5] text-[#789BAE]">
                            <MessageCircle size={36} />
                          </div>

                          <h3 className="mt-5 text-lg font-semibold text-[#5C4638]">
                            {t('¡Hola! ¿En qué podemos ayudarte?', 'Hello! How can we help you?')}
                          </h3>

                          <p className="mt-2 max-w-sm text-sm leading-6 text-[#927F72]">
                            {t(
                              'Selecciona una conversación o inicia una nueva para comunicarte con nuestro equipo.',
                              'Select a conversation or start a new one to contact our team.'
                            )}
                          </p>

                          <button
                            type="button"
                            onClick={iniciarConversacion}
                            disabled={cargandoChat}
                            className="mt-6 flex items-center gap-2 rounded-xl bg-[#A9C8D8] px-5 py-3 text-sm font-semibold text-[#425F70] transition hover:bg-[#94B9CC] disabled:opacity-50"
                          >
                            <MessageCircle size={17} />
                            {t('Nueva conversación', 'New conversation')}
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-3 border-b border-[#F0E9E2] p-5">
                            <button
                              type="button"
                              onClick={() => setConversacionActiva(null)}
                              className="rounded-lg p-2 text-[#806E61] hover:bg-[#F9F6F2] lg:hidden"
                              aria-label={t('Volver', 'Go back')}
                            >
                              <ArrowLeft size={19} />
                            </button>

                            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EAF2F5] text-[#789BAE]">
                              <MessageCircle size={21} />
                            </div>

                            <div>
                              <h3 className="font-semibold text-[#5C4638]">
                                {t('Atención Dreamy Beauty', 'Dreamy Beauty Support')}
                              </h3>
                              <p className="text-xs text-[#9B897D]">
                                {t('Conversación', 'Conversation')} #{conversacionActiva.id}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => abrirConversacion(conversacionActiva.id)}
                              className="ml-auto rounded-xl p-2 text-[#789BAE] transition hover:bg-[#EAF2F5]"
                              title={t('Actualizar mensajes', 'Refresh messages')}
                            >
                              <RefreshCw size={18} />
                            </button>
                          </div>

                          <div className="flex-1 space-y-4 overflow-y-auto bg-[#FDFBF8] p-4 md:p-6">
                            {cargandoChat && (
                              <p className="text-center text-xs text-[#9B897D]">
                                {t('Cargando conversación...', 'Loading conversation...')}
                              </p>
                            )}

                            {(conversacionActiva.mensajes || []).map((item) => {
                              const esMio = item.remitente_id === user?.id

                              return (
                                <div
                                  key={item.id}
                                  className={`flex ${esMio ? 'justify-end' : 'justify-start'}`}
                                >
                                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${
                                    esMio
                                      ? 'rounded-br-sm bg-[#DCEBF2] text-[#425F70]'
                                      : 'rounded-bl-sm border border-[#EEE5DC] bg-white text-[#5C4638]'
                                  }`}>
                                    <p className="mb-1 text-[10px] font-semibold opacity-70">
                                      {esMio
                                        ? t('Tú', 'You')
                                        : item.remitente?.rol === 'empleado'
                                          ? t('Atención al cliente', 'Customer support')
                                          : t('Cliente', 'Customer')}
                                    </p>

                                    <p className="whitespace-pre-wrap break-words text-sm leading-6">
                                      {item.contenido}
                                    </p>

                                    <p className="mt-2 text-right text-[10px] opacity-60">
                                      {formatoHora(item.fecha_creacion)}
                                    </p>
                                  </div>
                                </div>
                              )
                            })}

                            {(!conversacionActiva.mensajes ||
                              conversacionActiva.mensajes.length === 0) && (
                              <div className="py-12 text-center">
                                <MessageCircle size={28} className="mx-auto text-[#A9C8D8]" />
                                <p className="mt-3 text-sm text-[#927F72]">
                                  {t('Escribe tu primer mensaje para comenzar.', 'Write your first message to get started.')}
                                </p>
                              </div>
                            )}
                          </div>

                          {conversacionActiva.estado === 'cerrada' ? (
                            <div className="border-t border-[#F0E9E2] bg-[#F9F7F3] p-5 text-center text-sm text-[#927F72]">
                              {t('Esta conversación está cerrada.', 'This conversation is closed.')}
                            </div>
                          ) : (
                            <form
                              onSubmit={mandarMensaje}
                              className="flex items-end gap-3 border-t border-[#F0E9E2] bg-white p-4"
                            >
                              <textarea
                                value={textoMensaje}
                                onChange={(e) => setTextoMensaje(e.target.value)}
                                placeholder={t('Escribe tu mensaje...', 'Write your message...')}
                                maxLength={3000}
                                rows={2}
                                className="max-h-32 min-h-12 flex-1 resize-y rounded-xl border border-[#E8DED3] bg-[#FDFBF8] px-4 py-3 text-sm text-[#5C4638] outline-none transition focus:border-[#A9C8D8] focus:ring-2 focus:ring-[#DCEBF2]"
                              />

                              <button
                                type="submit"
                                disabled={!textoMensaje.trim() || enviandoMensaje}
                                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#A9C8D8] text-[#425F70] transition hover:bg-[#94B9CC] disabled:cursor-not-allowed disabled:opacity-50"
                                title={t('Enviar mensaje', 'Send message')}
                                aria-label={t('Enviar mensaje', 'Send message')}
                              >
                                {enviandoMensaje ? (
                                  <RefreshCw size={19} className="animate-spin" />
                                ) : (
                                  <Send size={19} />
                                )}
                              </button>
                            </form>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}

            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
