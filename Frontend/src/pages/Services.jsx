
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  Clock3,
  Sparkles,
  Heart,
  Palette,
  CheckCircle2,
  LoaderCircle,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const formatoPrecio = (valor, en) =>
  new Intl.NumberFormat(en ? 'en-US' : 'es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(Number(valor) || 0)

const iconos = [Palette, Heart, Sparkles, CheckCircle2]

export default function Services() {
  const { token, isAuthenticated, user } = useAuth()
  const { language } = useLanguage()

  const en = language === 'en'

  const [servicios, setServicios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [seleccionado, setSeleccionado] = useState(null)

  const [fecha, setFecha] = useState('')
  const [horario, setHorario] = useState('')
  const [mensaje, setMensaje] = useState('')

  const [enviando, setEnviando] = useState(false)
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    const cargarServicios = async () => {
      try {
        const respuesta = await fetch(`${API_URL}/servicios/`)

        if (!respuesta.ok) {
          throw new Error(
            en
              ? 'Could not load services.'
              : 'No fue posible cargar los servicios.'
          )
        }

        const datos = await respuesta.json()
        setServicios(datos)
      } catch (err) {
        setError(err.message)
      } finally {
        setCargando(false)
      }
    }

    cargarServicios()
  }, [en])

  const abrirSolicitud = (servicio) => {
    setSeleccionado(servicio)
    setAviso('')
    setFecha('')
    setHorario('')
    setMensaje('')
  }

  const cerrarSolicitud = () => {
    if (enviando) return

    setSeleccionado(null)
    setFecha('')
    setHorario('')
    setMensaje('')
  }

  const solicitar = async (e) => {
    e.preventDefault()

    if (!seleccionado) return
    if (!fecha || !horario.trim()) {
      setAviso(
        en
          ? 'Please complete the preferred date and time.'
          : 'Debes indicar la fecha y el horario para solicitar el servicio.'
      )
      return
    }

    if (fecha < new Date().toLocaleDateString('en-CA')) {
      setAviso(
        en
          ? 'The preferred date cannot be in the past.'
          : 'La fecha no puede ser anterior a hoy.'
      )
      return
    }

    if (!isAuthenticated || user?.role !== 'cliente') {
      setAviso(
        en
          ? 'Please sign in with a customer account to request a service.'
          : 'Inicia sesión con una cuenta de cliente para solicitar un servicio.'
      )
      return
    }

    setEnviando(true)
    setAviso('')

    try {
      const respuesta = await fetch(
        `${API_URL}/servicios/solicitudes`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            servicio_id: seleccionado.id,
            fecha_preferida: fecha,
            horario_preferido: horario.trim(),
            mensaje: mensaje.trim() || null,
          }),
        }
      )

      const datos = await respuesta.json().catch(() => ({}))

      if (!respuesta.ok) {
        throw new Error(
          datos.detail ||
            (en
              ? 'Could not send the request.'
              : 'No fue posible enviar la solicitud.')
        )
      }

      setSeleccionado(null)
      setFecha('')
      setHorario('')
      setMensaje('')

      setAviso(
        en
          ? 'Your request was registered and is pending confirmation.'
          : '¡Solicitud registrada! Está pendiente de confirmación.'
      )
    } catch (err) {
      setAviso(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#6B5343]">

      {/* PORTADA */}
      <section className="bg-[#EAF4F8] px-5 py-16 text-center sm:py-20">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#85B5CD]">
          {en ? 'Dreamy Beauty experience' : 'Experiencia Dreamy Beauty'}
        </p>

        <h1 className="text-3xl font-semibold sm:text-5xl">
          {en
            ? 'Beauty services made for you'
            : 'Servicios de belleza pensados para ti'}
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#887667] sm:text-base">
          {en
            ? 'Personalized guidance to help you feel confident in your makeup and skincare routine.'
            : 'Acompañamiento personalizado para que descubras lo mejor de tu maquillaje y rutina de skincare.'}
        </p>
      </section>

      {/* SERVICIOS */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">

        {aviso && (
          <div className="mb-6 rounded-xl border border-[#B9D9E8] bg-[#EAF4F8] p-4 text-sm">
            {aviso}
          </div>
        )}

        {cargando ? (
          <div className="flex justify-center py-20">
            <LoaderCircle className="animate-spin text-[#85B5CD]" size={35} />
          </div>
        ) : error ? (
          <div className="py-16 text-center">
            <p className="text-red-600">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-full bg-[#85B5CD] px-5 py-2 text-sm text-white"
            >
              {en ? 'Try again' : 'Intentar nuevamente'}
            </button>
          </div>
        ) : servicios.length === 0 ? (
          <p className="py-16 text-center">
            {en
              ? 'No services are currently available.'
              : 'Por el momento no hay servicios disponibles.'}
          </p>
        ) : (
          <div className="grid gap-7 md:grid-cols-2">

            {servicios.map((servicio, index) => {
              const Icono = iconos[index % iconos.length]

              const caracteristicas = (
                servicio.caracteristicas || ''
              )
                .split('\n')
                .filter(Boolean)

              return (
                <article
                  key={servicio.id}
                  className="overflow-hidden rounded-3xl border border-[#E9E0D7] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  {/* IMAGEN O ELEMENTO GRÁFICO */}
                  {servicio.imagen ? (
                    <img
                      src={servicio.imagen}
                      alt={servicio.nombre}
                      className="h-56 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-56 items-center justify-center bg-[#EAF4F8]">
                      <Icono
                        size={58}
                        strokeWidth={1.2}
                        className="text-[#85B5CD]"
                      />
                    </div>
                  )}

                  <div className="p-7">

                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <h2 className="text-xl font-semibold">
                        {servicio.nombre}
                      </h2>

                      <span className="rounded-full bg-[#EAF4F8] px-3 py-1 text-sm font-semibold text-[#648BA2]">
                        {formatoPrecio(servicio.precio, en)}
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-6 text-[#887667]">
                      {servicio.descripcion}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-4 text-xs text-[#887667]">

                      {servicio.duracion && (
                        <span className="flex items-center gap-1.5">
                          <Clock3 size={15} />
                          {servicio.duracion}
                        </span>
                      )}

                      <span className="capitalize">
                        {servicio.modalidad}
                      </span>
                    </div>

                    {caracteristicas.length > 0 && (
                      <ul className="mt-5 space-y-2 text-sm text-[#76675B]">
                        {caracteristicas.map((item, i) => (
                          <li
                            key={i}
                            className="flex gap-2"
                          >
                            <CheckCircle2
                              size={16}
                              className="mt-0.5 shrink-0 text-[#85B5CD]"
                            />
                            {item}
                          </li>
                        ))}
                      </ul>
                    )}

                    {servicio.condiciones && (
                      <p className="mt-5 border-t border-[#EEE7E0] pt-4 text-xs leading-5 text-[#9A8A7D]">
                        <strong>
                          {en ? 'Conditions: ' : 'Condiciones: '}
                        </strong>
                        {servicio.condiciones}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={() => abrirSolicitud(servicio)}
                      className="mt-6 w-full rounded-full bg-[#85B5CD] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#6F9FB8]"
                    >
                      {en ? 'Request this service' : 'Solicitar servicio'}
                    </button>

                  </div>
                </article>
              )
            })}

          </div>
        )}
      </section>

      {/* MODAL DE SOLICITUD */}
      {seleccionado && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 px-4 py-8"
          onClick={cerrarSolicitud}
        >
          <form
            onSubmit={solicitar}
            onClick={(e) => e.stopPropagation()}
            className="max-h-full w-full max-w-lg overflow-y-auto rounded-3xl bg-[#FDFBF7] p-7 shadow-xl"
          >
            <h2 className="text-2xl font-semibold">
              {en ? 'Request a service' : 'Solicitar un servicio'}
            </h2>

            <p className="mt-2 text-sm text-[#887667]">
              {seleccionado.nombre} · {formatoPrecio(seleccionado.precio, en)}
            </p>

            {!isAuthenticated || user?.role !== 'cliente' ? (
              <div className="mt-6 rounded-xl bg-[#EAF4F8] p-4 text-sm">
                {en
                  ? 'You need a customer account to send a request.'
                  : 'Necesitas iniciar sesión con una cuenta de cliente para enviar la solicitud.'}

                <Link
                  to="/login"
                  className="ml-1 font-semibold underline"
                >
                  {en ? 'Sign in' : 'Iniciar sesión'}
                </Link>
              </div>
            ) : (
              <>
                <label className="mt-6 block text-sm font-medium">
                  {en
                    ? 'Preferred date *'
                    : 'Fecha preferida *'}
                </label>

                <div className="relative mt-2">
                  <CalendarDays
                    className="absolute left-3 top-3.5 text-[#85B5CD]"
                    size={18}
                  />

                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                    className="w-full rounded-xl border border-[#E5D9CD] bg-white py-3 pl-10 pr-3 outline-none focus:border-[#85B5CD]"
                  />
                </div>

                <label className="mt-4 block text-sm font-medium">
                  {en
                    ? 'Preferred time *'
                    : 'Horario preferido *'}
                </label>

                <input
                  required
                  value={horario}
                  onChange={(e) => setHorario(e.target.value)}
                  maxLength={30}
                  placeholder={
                    en ? 'For example: afternoon' : 'Ej. En la tarde'
                  }
                  className="mt-2 w-full rounded-xl border border-[#E5D9CD] bg-white px-4 py-3 outline-none focus:border-[#85B5CD]"
                />

                <label className="mt-4 block text-sm font-medium">
                  {en
                    ? 'Additional details (optional)'
                    : 'Detalles adicionales (opcional)'}
                </label>

                <textarea
                  value={mensaje}
                  onChange={(e) => setMensaje(e.target.value)}
                  maxLength={500}
                  rows={3}
                  className="mt-2 w-full rounded-xl border border-[#E5D9CD] bg-white px-4 py-3 outline-none focus:border-[#85B5CD]"
                  placeholder={
                    en
                      ? 'Tell us what you need...'
                      : 'Cuéntanos qué necesitas...'
                  }
                />
              </>
            )}

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={cerrarSolicitud}
                className="flex-1 rounded-full border border-[#DCCFC3] px-4 py-3 text-sm"
              >
                {en ? 'Close' : 'Cerrar'}
              </button>

              {isAuthenticated && user?.role === 'cliente' && (
                <button
                  type="submit"
                  disabled={enviando}
                  className="flex-1 rounded-full bg-[#85B5CD] px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {enviando
                    ? en
                      ? 'Sending...'
                      : 'Enviando...'
                    : en
                      ? 'Send request'
                      : 'Enviar solicitud'}
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
