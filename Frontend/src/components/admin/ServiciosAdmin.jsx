
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Plus, Search, Pencil, Power, RefreshCw, X, BriefcaseBusiness,
  CalendarDays, Clock3, UserRound, Mail, Phone,
  AlertCircle, ClipboardList, CheckCircle2, Ban,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
).replace(/\/$/, '')

const FORMULARIO_INICIAL = {
  nombre: '',
  descripcion: '',
  precio: '',
  duracion: '',
  modalidad: 'virtual',
  caracteristicas: '',
  condiciones: '',
  imagen: '',
  activo: true,
}

const formatoPrecio = (valor) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(Number(valor || 0))

const fechaLegible = (valor, en) => {
  if (!valor) return en ? 'Not specified' : 'No especificada'

  const fecha = new Date(`${valor}T00:00:00`)
  if (Number.isNaN(fecha.getTime())) return valor

  return fecha.toLocaleDateString(en ? 'en-CO' : 'es-CO', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

export default function ServiciosAdmin() {
  const { token } = useAuth()
  const { language } = useLanguage()
  const en = language === 'en'
  const t = (es, english) => (en ? english : es)

  const [servicios, setServicios] = useState([])
  const [solicitudes, setSolicitudes] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [filtro, setFiltro] = useState('todos')
  const [pestana, setPestana] = useState('servicios')
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [solicitudActualizando, setSolicitudActualizando] = useState(null)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [modalAbierto, setModalAbierto] = useState(false)
  const [servicioEditar, setServicioEditar] = useState(null)
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL)

  const encabezados = useMemo(() => ({
    Authorization: `Bearer ${token || ''}`,
    'Content-Type': 'application/json',
  }), [token])

  const peticion = useCallback(async (ruta, opciones = {}) => {
    const respuesta = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      headers: {
        ...encabezados,
        ...(opciones.headers || {}),
      },
    })

    const datos = await respuesta.json().catch(() => null)

    if (!respuesta.ok) {
      throw new Error(
        typeof datos?.detail === 'string'
          ? datos.detail
          : t('No se pudo completar la operación.', 'The operation could not be completed.')
      )
    }

    return datos
  }, [encabezados, en])

  const cargarDatos = useCallback(async () => {
    setCargando(true)
    setError('')

    try {
      const [listaServicios, listaSolicitudes] = await Promise.all([
        peticion('/servicios/admin/todos'),
        peticion('/servicios/solicitudes/admin'),
      ])

      setServicios(Array.isArray(listaServicios) ? listaServicios : [])
      setSolicitudes(Array.isArray(listaSolicitudes) ? listaSolicitudes : [])
    } catch (err) {
      setError(err.message || t('No fue posible cargar la información.', 'Could not load information.'))
    } finally {
      setCargando(false)
    }
  }, [peticion, en])

  useEffect(() => {
    cargarDatos()
  }, [cargarDatos])

  const mostrarMensaje = (texto) => {
    setMensaje(texto)
    window.setTimeout(() => setMensaje(''), 3500)
  }

  const serviciosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase()

    return servicios.filter((servicio) => {
      const coincideTexto =
        !termino ||
        (servicio.nombre || '').toLowerCase().includes(termino) ||
        (servicio.descripcion || '').toLowerCase().includes(termino)

      const coincideEstado =
        filtro === 'todos' ||
        (filtro === 'activos' && servicio.activo !== false) ||
        (filtro === 'inactivos' && servicio.activo === false)

      return coincideTexto && coincideEstado
    })
  }, [servicios, busqueda, filtro])

  const abrirCrear = () => {
    setServicioEditar(null)
    setFormulario(FORMULARIO_INICIAL)
    setError('')
    setModalAbierto(true)
  }

  const abrirEditar = (servicio) => {
    setServicioEditar(servicio)
    setFormulario({
      nombre: servicio.nombre || '',
      descripcion: servicio.descripcion || '',
      precio: String(servicio.precio ?? ''),
      duracion: servicio.duracion || '',
      modalidad: servicio.modalidad || 'virtual',
      caracteristicas: servicio.caracteristicas || '',
      condiciones: servicio.condiciones || '',
      imagen: servicio.imagen || '',
      activo: servicio.activo !== false,
    })
    setError('')
    setModalAbierto(true)
  }

  const cambiarCampo = (evento) => {
    const { name, value, type, checked } = evento.target
    setFormulario((actual) => ({
      ...actual,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const guardarServicio = async (evento) => {
    evento.preventDefault()
    setError('')

    if (!formulario.nombre.trim() || !formulario.descripcion.trim()) {
      setError(t('El nombre y la descripción son obligatorios.', 'Name and description are required.'))
      return
    }

    if (formulario.nombre.trim().length > 80) {
      setError(t('El nombre no puede superar 80 caracteres.', 'Name cannot exceed 80 characters.'))
      return
    }

    if (formulario.descripcion.trim().length > 500) {
      setError(t('La descripción no puede superar 500 caracteres.', 'Description cannot exceed 500 characters.'))
      return
    }

    const precio = Number(formulario.precio)
    if (!Number.isFinite(precio) || precio < 0) {
      setError(t('Ingresa un precio válido.', 'Enter a valid price.'))
      return
    }

    setGuardando(true)

    const datos = {
      ...formulario,
      nombre: formulario.nombre.trim(),
      descripcion: formulario.descripcion.trim(),
      precio,
      duracion: formulario.duracion.trim(),
      caracteristicas: formulario.caracteristicas.trim(),
      condiciones: formulario.condiciones.trim(),
      imagen: formulario.imagen.trim(),
    }

    try {
      if (servicioEditar) {
        await peticion(`/servicios/${servicioEditar.id}`, {
          method: 'PUT',
          body: JSON.stringify(datos),
        })
        mostrarMensaje(t('Servicio actualizado correctamente.', 'Service updated successfully.'))
      } else {
        await peticion('/servicios/', {
          method: 'POST',
          body: JSON.stringify(datos),
        })
        mostrarMensaje(t('Servicio creado correctamente.', 'Service created successfully.'))
      }

      setModalAbierto(false)
      setServicioEditar(null)
      setFormulario(FORMULARIO_INICIAL)
      await cargarDatos()
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  const cambiarEstado = async (servicio) => {
    const nuevoEstado = servicio.activo === false

    try {
      await peticion(`/servicios/${servicio.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          nombre: servicio.nombre,
          descripcion: servicio.descripcion,
          precio: Number(servicio.precio || 0),
          duracion: servicio.duracion || '',
          modalidad: servicio.modalidad || 'virtual',
          caracteristicas: servicio.caracteristicas || '',
          condiciones: servicio.condiciones || '',
          imagen: servicio.imagen || '',
          activo: nuevoEstado,
        }),
      })

      mostrarMensaje(
        nuevoEstado
          ? t('Servicio activado.', 'Service activated.')
          : t('Servicio desactivado.', 'Service deactivated.')
      )
      await cargarDatos()
    } catch (err) {
      setError(err.message)
    }
  }

  // Cambiar el estado de una solicitud desde el panel del administrador.
  const cambiarEstadoSolicitud = async (solicitudId, nuevoEstado) => {
    setError('')
    setSolicitudActualizando(solicitudId)

    try {
      await peticion(`/servicios/solicitudes/${solicitudId}/estado`, {
        method: 'PATCH',
        body: JSON.stringify({ estado: nuevoEstado }),
      })

      const mensajes = {
        confirmado: t('Solicitud confirmada correctamente.', 'Request confirmed successfully.'),
        completado: t('Solicitud marcada como completada.', 'Request marked as completed.'),
        cancelado: t('Solicitud cancelada correctamente.', 'Request cancelled successfully.'),
      }

      mostrarMensaje(mensajes[nuevoEstado] || t('Estado actualizado.', 'Status updated.'))
      await cargarDatos()
    } catch (err) {
      setError(err.message || t('No se pudo actualizar la solicitud.', 'Could not update the request.'))
    } finally {
      setSolicitudActualizando(null)
    }
  }

  const estadoSolicitud = (estado) => {
    const estilos = {
      pendiente: 'bg-amber-100 text-amber-700',
      confirmado: 'bg-blue-100 text-blue-700',
      completado: 'bg-green-100 text-green-700',
      cancelado: 'bg-red-100 text-red-700',
    }

    const nombres = {
      pendiente: t('Pendiente', 'Pending'),
      confirmado: t('Confirmada', 'Confirmed'),
      completado: t('Completada', 'Completed'),
      cancelado: t('Cancelada', 'Cancelled'),
    }

    return (
      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${estilos[estado] || 'bg-gray-100 text-gray-600'}`}>
        {nombres[estado] || estado || t('Sin estado', 'No status')}
      </span>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-[#493a32]">
            {t('Gestión de servicios', 'Service management')}
          </h2>
          <p className="mt-1 text-sm text-[#8d8076]">
            {t('Administra el catálogo de servicios y revisa las solicitudes de los clientes.', 'Manage the service catalog and review customer requests.')}
          </p>
        </div>

        <button
          onClick={cargarDatos}
          disabled={cargando}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#e8e0d7] bg-white px-4 py-2.5 text-sm font-semibold text-[#648ba2] hover:bg-[#eaf3f8] disabled:opacity-50"
        >
          <RefreshCw size={17} className={cargando ? 'animate-spin' : ''} />
          {t('Actualizar', 'Refresh')}
        </button>
      </div>

      {mensaje && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {mensaje}
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setPestana('servicios')}
          className={`rounded-xl px-4 py-2.5 text-sm font-semibold ${pestana === 'servicios' ? 'bg-[#789eb2] text-white' : 'border border-[#e8e0d7] bg-white text-[#81746a]'}`}
        >
          <span className="inline-flex items-center gap-2">
            <BriefcaseBusiness size={17} />
            {t('Servicios', 'Services')}
          </span>
        </button>

        <button
          onClick={() => setPestana('solicitudes')}
          className={`rounded-xl px-4 py-2.5 text-sm font-semibold ${pestana === 'solicitudes' ? 'bg-[#789eb2] text-white' : 'border border-[#e8e0d7] bg-white text-[#81746a]'}`}
        >
          <span className="inline-flex items-center gap-2">
            <ClipboardList size={17} />
            {t('Solicitudes', 'Requests')} ({solicitudes.length})
          </span>
        </button>
      </div>

      {pestana === 'servicios' ? (
        <>
          <div className="flex flex-col gap-3 rounded-2xl border border-[#e8e0d7] bg-white p-4 md:flex-row">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a38b79]" />
              <input
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder={t('Buscar servicio...', 'Search services...')}
                className="w-full rounded-xl border border-[#e8e0d7] py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#85b5cd]"
              />
            </div>

            <select
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
              className="rounded-xl border border-[#e8e0d7] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#85b5cd]"
            >
              <option value="todos">{t('Todos los estados', 'All statuses')}</option>
              <option value="activos">{t('Activos', 'Active')}</option>
              <option value="inactivos">{t('Inactivos', 'Inactive')}</option>
            </select>

            <button
              onClick={abrirCrear}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#789eb2] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#638ba2]"
            >
              <Plus size={18} />
              {t('Nuevo servicio', 'New service')}
            </button>
          </div>

          {cargando ? (
            <div className="rounded-2xl bg-white p-10 text-center text-sm text-[#8d8076]">
              {t('Cargando servicios...', 'Loading services...')}
            </div>
          ) : serviciosFiltrados.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d9cec4] bg-white p-10 text-center">
              <BriefcaseBusiness size={34} className="mx-auto text-[#a9c8d8]" />
              <p className="mt-3 font-semibold text-[#493a32]">
                {t('No hay servicios para mostrar.', 'No services to display.')}
              </p>
              <p className="mt-1 text-sm text-[#8d8076]">
                {t('Crea el primer servicio con el botón “Nuevo servicio”.', 'Create the first service using the “New service” button.')}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {serviciosFiltrados.map((servicio) => (
                <article
                  key={servicio.id}
                  className="overflow-hidden rounded-2xl border border-[#e8e0d7] bg-white shadow-sm"
                >
                  {servicio.imagen ? (
                    <img
                      src={servicio.imagen}
                      alt={servicio.nombre}
                      className="h-40 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-32 items-center justify-center bg-[#eaf3f8] text-[#789eb2]">
                      <BriefcaseBusiness size={42} />
                    </div>
                  )}

                  <div className="space-y-3 p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-[#493a32]">{servicio.nombre}</h3>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${servicio.activo === false ? 'bg-gray-100 text-gray-600' : 'bg-green-100 text-green-700'}`}>
                        {servicio.activo === false ? t('Inactivo', 'Inactive') : t('Activo', 'Active')}
                      </span>
                    </div>

                    <p className="line-clamp-3 text-sm text-[#81746a]">
                      {servicio.descripcion}
                    </p>

                    <div className="flex flex-wrap gap-3 text-xs text-[#8d8076]">
                      {servicio.duracion && (
                        <span className="inline-flex items-center gap-1">
                          <Clock3 size={14} />
                          {servicio.duracion}
                        </span>
                      )}
                      {servicio.modalidad && (
                        <span className="capitalize">{servicio.modalidad}</span>
                      )}
                    </div>

                    <p className="text-lg font-bold text-[#648ba2]">
                      {formatoPrecio(servicio.precio)}
                    </p>

                    <div className="flex gap-2 border-t border-[#f0ebe6] pt-3">
                      <button
                        onClick={() => abrirEditar(servicio)}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#eaf3f8] px-3 py-2 text-sm font-semibold text-[#587f96] hover:bg-[#dcecf4]"
                      >
                        <Pencil size={15} />
                        {t('Editar', 'Edit')}
                      </button>

                      <button
                        onClick={() => cambiarEstado(servicio)}
                        className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${servicio.activo === false ? 'bg-green-50 text-green-700 hover:bg-green-100' : 'bg-amber-50 text-amber-700 hover:bg-amber-100'}`}
                      >
                        <Power size={15} />
                        {servicio.activo === false ? t('Activar', 'Activate') : t('Desactivar', 'Deactivate')}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-4">
          {cargando ? (
            <div className="rounded-2xl bg-white p-10 text-center text-sm text-[#8d8076]">
              {t('Cargando solicitudes...', 'Loading requests...')}
            </div>
          ) : solicitudes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d9cec4] bg-white p-10 text-center">
              <CalendarDays size={34} className="mx-auto text-[#a9c8d8]" />
              <p className="mt-3 font-semibold text-[#493a32]">
                {t('Todavía no hay solicitudes.', 'There are no requests yet.')}
              </p>
            </div>
          ) : (
            solicitudes.map((solicitud) => {
              const cliente = solicitud.usuario || solicitud.cliente || {}
              const servicio = solicitud.servicio || {}

              return (
                <article
                  key={solicitud.id}
                  className="rounded-2xl border border-[#e8e0d7] bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <h3 className="font-bold text-[#493a32]">
                        {servicio.nombre || solicitud.servicio_nombre || t('Servicio solicitado', 'Requested service')}
                      </h3>
                      <p className="mt-1 text-sm text-[#8d8076]">
                        #{solicitud.id} · {fechaLegible(solicitud.fecha_preferida, en)}
                      </p>
                    </div>

                    {estadoSolicitud(solicitud.estado)}
                  </div>

                  <div className="mt-4 grid gap-3 text-sm text-[#81746a] sm:grid-cols-2">
                    <p className="flex items-center gap-2">
                      <UserRound size={16} />
                      {`${cliente.nombre || cliente.name || ''} ${cliente.apellido || cliente.lastName || ''}`.trim() || t('Cliente', 'Customer')}
                    </p>

                    {cliente.correo && (
                      <p className="flex items-center gap-2">
                        <Mail size={16} />
                        {cliente.correo}
                      </p>
                    )}

                    {cliente.telefono && (
                      <p className="flex items-center gap-2">
                        <Phone size={16} />
                        {cliente.telefono}
                      </p>
                    )}

                    {solicitud.horario_preferido && (
                      <p className="flex items-center gap-2">
                        <Clock3 size={16} />
                        {solicitud.horario_preferido}
                      </p>
                    )}
                  </div>

                  {solicitud.mensaje && (
                    <div className="mt-4 rounded-xl bg-[#f8f6f2] p-3 text-sm text-[#6f6258]">
                      <p className="mb-1 font-semibold">
                        {t('Mensaje del cliente', 'Customer message')}
                      </p>
                      {solicitud.mensaje}
                    </div>
                  )}

                  {/* Acciones disponibles según el estado de la solicitud */}
                  {solicitud.estado !== 'completado' && solicitud.estado !== 'cancelado' && (
                    <div className="mt-4 flex flex-col gap-2 border-t border-[#f0ebe6] pt-4 sm:flex-row sm:justify-end">
                      {solicitud.estado === 'pendiente' && (
                        <>
                          <button
                            type="button"
                            onClick={() => cambiarEstadoSolicitud(solicitud.id, 'confirmado')}
                            disabled={solicitudActualizando === solicitud.id}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#eaf3f8] px-4 py-2.5 text-sm font-semibold text-[#587f96] hover:bg-[#dcecf4] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <CheckCircle2 size={16} />
                            {solicitudActualizando === solicitud.id
                              ? t('Actualizando...', 'Updating...')
                              : t('Confirmar solicitud', 'Confirm request')}
                          </button>

                          <button
                            type="button"
                            onClick={() => cambiarEstadoSolicitud(solicitud.id, 'cancelado')}
                            disabled={solicitudActualizando === solicitud.id}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Ban size={16} />
                            {t('Cancelar solicitud', 'Cancel request')}
                          </button>
                        </>
                      )}

                      {solicitud.estado === 'confirmado' && (
                        <button
                          type="button"
                          onClick={() => cambiarEstadoSolicitud(solicitud.id, 'completado')}
                          disabled={solicitudActualizando === solicitud.id}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-50 px-4 py-2.5 text-sm font-semibold text-green-700 hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <CheckCircle2 size={16} />
                          {solicitudActualizando === solicitud.id
                            ? t('Actualizando...', 'Updating...')
                            : t('Marcar como completada', 'Mark as completed')}
                        </button>
                      )}
                    </div>
                  )}
                </article>
              )
            })
          )}
        </div>
      )}

      {modalAbierto && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-6 w-full max-w-2xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#f0ebe6] px-6 py-4">
              <div>
                <h3 className="font-bold text-[#493a32]">
                  {servicioEditar ? t('Editar servicio', 'Edit service') : t('Crear servicio', 'Create service')}
                </h3>
                <p className="mt-1 text-xs text-[#9b8d82]">
                  {t('Completa la información que verán los clientes.', 'Complete the information customers will see.')}
                </p>
              </div>

              <button
                onClick={() => !guardando && setModalAbierto(false)}
                className="rounded-lg p-2 text-[#8d8076] hover:bg-[#f8f6f2]"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={guardarServicio} className="max-h-[75vh] space-y-4 overflow-y-auto p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-semibold text-[#6f6258]">
                  {t('Nombre del servicio', 'Service name')} *
                  <input
                    name="nombre"
                    value={formulario.nombre}
                    onChange={cambiarCampo}
                    maxLength={80}
                    required
                    className="mt-1 w-full rounded-xl border border-[#e8e0d7] px-3 py-2.5 font-normal outline-none focus:border-[#85b5cd]"
                  />
                </label>

                <label className="text-sm font-semibold text-[#6f6258]">
                  {t('Precio (COP)', 'Price (COP)')} *
                  <input
                    name="precio"
                    type="number"
                    min="0"
                    step="1000"
                    value={formulario.precio}
                    onChange={cambiarCampo}
                    required
                    className="mt-1 w-full rounded-xl border border-[#e8e0d7] px-3 py-2.5 font-normal outline-none focus:border-[#85b5cd]"
                  />
                </label>

                <label className="text-sm font-semibold text-[#6f6258]">
                  {t('Duración', 'Duration')}
                  <input
                    name="duracion"
                    value={formulario.duracion}
                    onChange={cambiarCampo}
                    placeholder="Ej. 30 minutos"
                    className="mt-1 w-full rounded-xl border border-[#e8e0d7] px-3 py-2.5 font-normal outline-none focus:border-[#85b5cd]"
                  />
                </label>

                <label className="text-sm font-semibold text-[#6f6258]">
                  {t('Modalidad', 'Modality')}
                  <select
                    name="modalidad"
                    value={formulario.modalidad}
                    onChange={cambiarCampo}
                    className="mt-1 w-full rounded-xl border border-[#e8e0d7] bg-white px-3 py-2.5 font-normal outline-none focus:border-[#85b5cd]"
                  >
                    <option value="virtual">{t('Virtual', 'Virtual')}</option>
                    <option value="presencial">{t('Presencial', 'In person')}</option>
                    <option value="digital">{t('Digital', 'Digital')}</option>
                  </select>
                </label>
              </div>

              <label className="block text-sm font-semibold text-[#6f6258]">
                {t('Descripción', 'Description')} *
                <textarea
                  name="descripcion"
                  value={formulario.descripcion}
                  onChange={cambiarCampo}
                  maxLength={500}
                  rows={3}
                  required
                  className="mt-1 w-full rounded-xl border border-[#e8e0d7] px-3 py-2.5 font-normal outline-none focus:border-[#85b5cd]"
                />
                <span className="mt-1 block text-right text-xs font-normal text-[#a38b79]">
                  {formulario.descripcion.length}/500
                </span>
              </label>

              <label className="block text-sm font-semibold text-[#6f6258]">
                {t('Características', 'Features')}
                <textarea
                  name="caracteristicas"
                  value={formulario.caracteristicas}
                  onChange={cambiarCampo}
                  rows={3}
                  placeholder={t('Describe qué incluye el servicio.', 'Describe what the service includes.')}
                  className="mt-1 w-full rounded-xl border border-[#e8e0d7] px-3 py-2.5 font-normal outline-none focus:border-[#85b5cd]"
                />
              </label>

              <label className="block text-sm font-semibold text-[#6f6258]">
                {t('Condiciones', 'Conditions')}
                <textarea
                  name="condiciones"
                  value={formulario.condiciones}
                  onChange={cambiarCampo}
                  rows={2}
                  placeholder={t('Ej. Reservar con anticipación.', 'E.g. Book in advance.')}
                  className="mt-1 w-full rounded-xl border border-[#e8e0d7] px-3 py-2.5 font-normal outline-none focus:border-[#85b5cd]"
                />
              </label>

              <label className="block text-sm font-semibold text-[#6f6258]">
                {t('URL de imagen (opcional)', 'Image URL (optional)')}
                <input
                  name="imagen"
                  type="url"
                  value={formulario.imagen}
                  onChange={cambiarCampo}
                  className="mt-1 w-full rounded-xl border border-[#e8e0d7] px-3 py-2.5 font-normal outline-none focus:border-[#85b5cd]"
                />
              </label>

              <label className="flex items-center gap-2 text-sm font-medium text-[#6f6258]">
                <input
                  name="activo"
                  type="checkbox"
                  checked={formulario.activo}
                  onChange={cambiarCampo}
                  className="h-4 w-4 accent-[#789eb2]"
                />
                {t('Servicio activo y visible para los clientes', 'Service active and visible to customers')}
              </label>

              {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </p>
              )}

              <div className="flex flex-col-reverse gap-2 border-t border-[#f0ebe6] pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  disabled={guardando}
                  className="rounded-xl border border-[#e8e0d7] px-5 py-2.5 text-sm font-semibold text-[#81746a] hover:bg-[#f8f6f2]"
                >
                  {t('Cancelar', 'Cancel')}
                </button>

                <button
                  type="submit"
                  disabled={guardando}
                  className="rounded-xl bg-[#789eb2] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#638ba2] disabled:opacity-50"
                >
                  {guardando ? t('Guardando...', 'Saving...') : t('Guardar servicio', 'Save service')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
