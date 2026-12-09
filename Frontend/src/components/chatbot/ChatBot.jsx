
import { useEffect, useRef, useState } from 'react'
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  Bot,
  UserRound,
  RotateCcw,
  LoaderCircle,
  ShoppingBag,
  Heart,
  Package,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'

import { generarRespuesta } from './chatbotLogic'

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
).replace(/\/$/, '')

const formatearPrecio = (precio, en) =>
  new Intl.NumberFormat(en ? 'en-US' : 'es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(Number(precio) || 0)

const bienvenida = (en, nombre) =>
  en
    ? `Hi${nombre ? `, ${nombre}` : ''}! Welcome to Dreamy Beauty. 💗\n\nI'm Dreamy Assistant. I can help you with products, services, prices, shipping, purchases and orders.\n\nWhat would you like to know?`
    : `¡Hola${nombre ? `, ${nombre}` : ''}! Bienvenida a Dreamy Beauty. 💗\n\nSoy Dreamy Assistant y estoy aquí para ayudarte con productos, servicios, precios, envíos, compras y pedidos.\n\n¿Qué te gustaría consultar?`

const opcionesRapidas = (en) =>
  en
    ? [
        { label: 'Products', value: 'What products do you have?', icon: ShoppingBag },
        { label: 'Services', value: 'What services do you offer?', icon: Heart },
        { label: 'Shipping', value: 'How much does shipping cost?', icon: Package },
        { label: 'My orders', value: 'I want to check my orders', icon: Package },
      ]
    : [
        { label: 'Productos', value: '¿Qué productos tienen?', icon: ShoppingBag },
        { label: 'Servicios', value: '¿Qué servicios ofrecen?', icon: Heart },
        { label: 'Envíos', value: '¿Qué vale el envío?', icon: Package },
        { label: 'Mis pedidos', value: 'Quiero consultar mis pedidos', icon: Package },
      ]

export default function ChatBot() {
  const { user, token, isAuthenticated, loadingAuth } = useAuth()
  const { language } = useLanguage()

  const en = language === 'en'

  // AuthContext valida el token contra /auth/perfil y descarta cuentas inactivas.
  // Exigimos además usuario y token para no confiar solo en un estado visual.
  const puedeUsarChat = Boolean(
    isAuthenticated && !loadingAuth && token && user
  )

  const [abierto, setAbierto] = useState(false)
  const [texto, setTexto] = useState('')
  const [escribiendo, setEscribiendo] = useState(false)

  const [mensajes, setMensajes] = useState(() => [
    {
      id: 'bienvenida',
      tipo: 'bot',
      texto: bienvenida(language === 'en', user?.name),
    },
  ])

  const [productos, setProductos] = useState([])
  const [servicios, setServicios] = useState([])
  const [contextoAnterior, setContextoAnterior] = useState(null)

  const mensajesRef = useRef(null)
  const temporizadorRef = useRef(null)

  const t = (es, english) => (en ? english : es)

  // CARGAR PRODUCTOS Y SERVICIOS SOLO PARA USUARIOS AUTENTICADOS
  useEffect(() => {
    if (!puedeUsarChat) {
      setProductos([])
      setServicios([])
      return
    }

    const cargarDatos = async () => {
      try {
        const [respuestaProductos, respuestaServicios] =
          await Promise.all([
            fetch(`${API_URL}/productos/`),
            fetch(`${API_URL}/servicios/`),
          ])

        if (respuestaProductos.ok) {
          const datosProductos = await respuestaProductos.json()
          setProductos(Array.isArray(datosProductos) ? datosProductos : [])
        }

        if (respuestaServicios.ok) {
          const datosServicios = await respuestaServicios.json()
          setServicios(Array.isArray(datosServicios) ? datosServicios : [])
        }
      } catch (error) {
        console.error('Error cargando información del chatbot:', error)
      }
    }

    cargarDatos()
  }, [puedeUsarChat])

  // CERRAR Y LIMPIAR EL CHAT CUANDO SE CIERRA LA SESIÓN.
  // AL INICIAR SESIÓN, MOSTRAR UNA BIENVENIDA CON EL NOMBRE DEL USUARIO.
  useEffect(() => {
    if (!puedeUsarChat) {
      setAbierto(false)
      setTexto('')
      setEscribiendo(false)
      setContextoAnterior(null)

      if (temporizadorRef.current) {
        clearTimeout(temporizadorRef.current)
        temporizadorRef.current = null
      }

      setMensajes([])
      return
    }

    setMensajes([
      {
        id: `${Date.now()}-bienvenida`,
        tipo: 'bot',
        texto: bienvenida(en, user?.name),
      },
    ])
  }, [puedeUsarChat, user?.id, en, user?.name])

  // MANTENER EL CHAT EN EL ÚLTIMO MENSAJE
  useEffect(() => {
    if (mensajesRef.current) {
      mensajesRef.current.scrollTop =
        mensajesRef.current.scrollHeight
    }
  }, [mensajes, escribiendo])

  // LIMPIAR TEMPORIZADOR
  useEffect(() => {
    return () => {
      if (temporizadorRef.current) {
        clearTimeout(temporizadorRef.current)
      }
    }
  }, [])

  // CONSULTAR PEDIDOS DEL CLIENTE AUTENTICADO
  const consultarPedidos = async (consulta) => {
    if (!puedeUsarChat || user?.role !== 'cliente') {
      return t(
        'Para consultar tus pedidos debes iniciar sesión con una cuenta de cliente. 💗',
        'To check your orders, you must sign in with a customer account. 💗'
      )
    }

    try {
      const respuesta = await fetch(`${API_URL}/pedidos/mis-pedidos`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (!respuesta.ok) {
        throw new Error('No fue posible consultar los pedidos')
      }

      const datos = await respuesta.json()

      if (!Array.isArray(datos) || datos.length === 0) {
        return t(
          'Todavía no tienes pedidos registrados. Cuando realices una compra, podrás consultar aquí su estado.',
          'You do not have any registered orders yet. Once you make a purchase, you can check their status here.'
        )
      }

      const coincidencia = consulta.match(/(?:pedido|orden)\s*#?\s*(\d+)/i)

      const pedidoBuscado = coincidencia
        ? datos.find(
            (pedido) =>
              Number(pedido.id) === Number(coincidencia[1])
          )
        : null

      if (coincidencia && !pedidoBuscado) {
        return t(
          `No encontré el pedido número ${coincidencia[1]} en tu cuenta.`,
          `I couldn't find order number ${coincidencia[1]} in your account.`
        )
      }

      const pedidosOrdenados = [...datos].sort(
        (a, b) =>
          new Date(b.fecha_creacion || 0) -
          new Date(a.fecha_creacion || 0)
      )

      const lista = pedidoBuscado
        ? [pedidoBuscado]
        : pedidosOrdenados.slice(0, 3)

      const detalle = lista.map((pedido) => {
        const fecha = pedido.fecha_creacion
          ? new Date(pedido.fecha_creacion).toLocaleDateString(
              en ? 'en-US' : 'es-CO'
            )
          : t('No disponible', 'Unavailable')

        return [
          `${t('Pedido', 'Order')} #${pedido.id}`,
          `${t('Fecha', 'Date')}: ${fecha}`,
          `${t('Estado', 'Status')}: ${pedido.estado || t('Sin estado', 'No status')}`,
          `${t('Estado del pago', 'Payment status')}: ${pedido.estado_pago || t('No disponible', 'Unavailable')}`,
          `${t('Total', 'Total')}: ${formatearPrecio(pedido.total, en)}`,
        ].join('\n')
      })

      return pedidoBuscado
        ? `${t('Encontré tu pedido:', 'I found your order:')}\n\n${detalle.join('\n\n')}`
        : `${t('Estos son tus pedidos más recientes:', 'Here are your most recent orders:')}\n\n${detalle.join('\n\n')}\n\n${t('Si buscas uno en particular, escribe su número. Ejemplo: pedido 12.', 'If you are looking for a specific order, enter its number. Example: order 12.')}`
    } catch (error) {
      console.error('Error consultando pedidos:', error)

      return t(
        'No pude consultar tus pedidos en este momento. Inténtalo nuevamente más tarde.',
        'I could not retrieve your orders right now. Please try again later.'
      )
    }
  }

  // GENERAR RESPUESTA
  const obtenerRespuesta = async (consulta) => {
    const resultado = generarRespuesta({
      texto: consulta,
      idioma: en ? 'en' : 'es',
      productos,
      servicios,
      contextoAnterior,
    })

    if (resultado.intencion) {
      setContextoAnterior(resultado.intencion)
    }

    if (resultado.intencion === 'pedidos') {
      return consultarPedidos(consulta)
    }

    return resultado.respuesta
  }

  // ENVIAR MENSAJE
  const enviarMensaje = (contenido) => {
    const consulta = contenido.trim()

    if (!puedeUsarChat || !consulta || escribiendo) return

    setMensajes((actuales) => [
      ...actuales,
      {
        id: `${Date.now()}-usuario`,
        tipo: 'usuario',
        texto: consulta,
      },
    ])

    setTexto('')
    setEscribiendo(true)

    temporizadorRef.current = setTimeout(async () => {
      const respuesta = await obtenerRespuesta(consulta)

      setMensajes((actuales) => [
        ...actuales,
        {
          id: `${Date.now()}-bot`,
          tipo: 'bot',
          texto: respuesta,
        },
      ])

      setEscribiendo(false)
    }, 450)
  }

  // REINICIAR CONVERSACIÓN
  const reiniciarConversacion = () => {
    if (temporizadorRef.current) {
      clearTimeout(temporizadorRef.current)
    }

    setTexto('')
    setEscribiendo(false)
    setContextoAnterior(null)

    setMensajes([
      {
        id: `${Date.now()}-bienvenida`,
        tipo: 'bot',
        texto: bienvenida(en, user?.name),
      },
    ])
  }

  // EL CHATBOT SOLO SE MUESTRA A USUARIOS CON SESIÓN ACTIVA.
  if (!puedeUsarChat) return null

  return (
    <>
      {/* VENTANA DE CONVERSACIÓN */}
      {abierto && (
        <section
          className="fixed bottom-24 right-4 z-[100] flex h-[min(590px,calc(100vh-125px))] w-[min(390px,calc(100vw-32px))] flex-col overflow-hidden rounded-3xl border border-[#E5D9CD] bg-[#FFFCF7] shadow-2xl sm:right-6"
          aria-label={t('Asistente virtual', 'Virtual assistant')}
        >
          {/* ENCABEZADO */}
          <div className="flex items-center justify-between bg-[#EAF4F8] px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#83AEC3]">
                <Sparkles size={23} />
              </div>

              <div>
                <h2 className="font-semibold text-[#624D3F]">
                  Dreamy Assistant
                </h2>

                <p className="flex items-center gap-1.5 text-xs text-[#7896A5]">
                  <span className="h-2 w-2 rounded-full bg-green-500" />
                  {t('Asistente virtual', 'Virtual assistant')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={reiniciarConversacion}
                title={t('Reiniciar conversación', 'Reset conversation')}
                aria-label={t('Reiniciar conversación', 'Reset conversation')}
                className="rounded-full p-2 text-[#7896A5] transition hover:bg-white"
              >
                <RotateCcw size={17} />
              </button>

              <button
                type="button"
                onClick={() => setAbierto(false)}
                title={t('Cerrar chat', 'Close chat')}
                aria-label={t('Cerrar chat', 'Close chat')}
                className="rounded-full p-2 text-[#624D3F] transition hover:bg-white"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* MENSAJES */}
          <div
            ref={mensajesRef}
            className="flex-1 space-y-4 overflow-y-auto bg-[#FFFCF7] px-4 py-5"
          >
            {mensajes.map((mensaje) => {
              const esUsuario = mensaje.tipo === 'usuario'

              return (
                <div
                  key={mensaje.id}
                  className={`flex items-end gap-2 ${
                    esUsuario ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {!esUsuario && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAF4F8] text-[#83AEC3]">
                      <Bot size={17} />
                    </div>
                  )}

                  <div
                    className={`max-w-[84%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                      esUsuario
                        ? 'rounded-br-md bg-[#A9D0E3] text-[#594A40]'
                        : 'rounded-bl-md border border-[#EAE1D8] bg-white text-[#6B5343]'
                    }`}
                  >
                    <p className="whitespace-pre-line">
                      {mensaje.texto}
                    </p>
                  </div>

                  {esUsuario && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F3EEE6] text-[#927F70]">
                      <UserRound size={17} />
                    </div>
                  )}
                </div>
              )
            })}

            {escribiendo && (
              <div className="flex items-end gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EAF4F8] text-[#83AEC3]">
                  <Bot size={17} />
                </div>

                <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-[#EAE1D8] bg-white px-4 py-3 text-sm text-[#927F70]">
                  <LoaderCircle size={16} className="animate-spin" />
                  {t('Escribiendo...', 'Typing...')}
                </div>
              </div>
            )}
          </div>

          {/* PREGUNTAS RÁPIDAS */}
          <div className="border-t border-[#EEE5DC] bg-[#FFFCF7] px-4 pt-3">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#A18F81]">
              {t('Preguntas frecuentes', 'Quick questions')}
            </p>

            <div className="flex gap-2 overflow-x-auto pb-3">
              {opcionesRapidas(en).map((opcion) => {
                const Icono = opcion.icon

                return (
                  <button
                    key={opcion.label}
                    type="button"
                    disabled={escribiendo}
                    onClick={() => enviarMensaje(opcion.value)}
                    className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#D8E8EF] bg-[#EAF4F8] px-3 py-2 text-xs font-medium text-[#648BA2] transition hover:bg-[#DCEEF5] disabled:opacity-50"
                  >
                    <Icono size={13} />
                    {opcion.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* CAMPO PARA ESCRIBIR */}
          <form
            onSubmit={(event) => {
              event.preventDefault()
              enviarMensaje(texto)
            }}
            className="flex items-center gap-2 border-t border-[#EEE5DC] bg-white p-3"
          >
            <input
              type="text"
              value={texto}
              onChange={(event) => setTexto(event.target.value)}
              placeholder={t('Escribe tu pregunta...', 'Type your question...')}
              maxLength={300}
              disabled={escribiendo}
              className="min-w-0 flex-1 rounded-full border border-[#E5D9CD] bg-[#FFFCF7] px-4 py-3 text-sm text-[#624D3F] outline-none placeholder:text-[#B2A397] focus:border-[#A9D0E3] disabled:opacity-60"
            />

            <button
              type="submit"
              disabled={!texto.trim() || escribiendo}
              aria-label={t('Enviar mensaje', 'Send message')}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#85B5CD] text-white transition hover:bg-[#719EB5] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={18} />
            </button>
          </form>
        </section>
      )}

      {/* BOTÓN FLOTANTE */}
      <button
        type="button"
        onClick={() => setAbierto((actual) => !actual)}
        aria-label={
          abierto
            ? t('Cerrar asistente virtual', 'Close virtual assistant')
            : t('Abrir asistente virtual', 'Open virtual assistant')
        }
        title={t('¿Necesitas ayuda?', 'Need help?')}
        className="fixed bottom-24 right-5 z-[100] flex h-14 w-14 items-center justify-center rounded-full bg-[#85B5CD] text-white shadow-xl transition hover:scale-105 hover:bg-[#719EB5] focus:outline-none focus:ring-4 focus:ring-[#A9D0E3]/50 sm:right-6"
      >
        {abierto ? <X size={25} /> : <MessageCircle size={26} />}

        {!abierto && (
          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#FFFCF7] bg-[#F3EEE6] text-[10px] font-bold text-[#624D3F]">
            1
          </span>
        )}
      </button>
    </>
  )
}
