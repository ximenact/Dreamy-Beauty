
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ProductosAdmin from '../components/admin/ProductosAdmin'
import GestionUsuariosAdmin from '../components/GestionUsuariosAdmin'
import ServiciosAdmin from '../components/admin/ServiciosAdmin'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'

import {
  BriefcaseBusiness,
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  LogOut,
  Menu,
  X,
  RefreshCw,
  ChevronRight,
  Eye,
  CircleDollarSign,
  ClipboardList,
  ShieldCheck,
  Store,
  Search,
  Filter,
  Pencil,
  Trash2,
  UserCheck,
  UserX,
  CheckCircle,
  Clock,
  AlertTriangle,
  Phone,
  Mail,
  MapPin,
  FileText,
  ChevronDown,
  TrendingUp,
  PackageCheck,
} from 'lucide-react'


const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const ESTADOS_PEDIDO = [
  'pendiente',
  'confirmado',
  'enviado',
  'entregado',
  'cancelado',
]

const ROLES = ['administrador', 'empleado', 'cliente']

const formatoPrecio = (valor) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(Number(valor) || 0)

const nombreCompleto = (usuario, en = false) =>
  `${usuario?.name || usuario?.nombre || ''} ${
    usuario?.lastName || usuario?.apellido || ''
  }`.trim() || (en ? 'User without a name' : 'Usuario sin nombre')

const obtenerToken = (token) =>
  token ||
  localStorage.getItem('token') ||
  localStorage.getItem('access_token') ||
  ''

const traducirEstado = (estado, en = false) => {
  const traducciones = {
    pendiente: en ? 'Pending' : 'Pendiente',
    confirmado: en ? 'Confirmed' : 'Confirmado',
    enviado: en ? 'Shipped' : 'Enviado',
    entregado: en ? 'Delivered' : 'Entregado',
    cancelado: en ? 'Cancelled' : 'Cancelado',
  }

  return traducciones[estado] || estado || (en ? 'No status' : 'Sin estado')
}

const traducirRol = (rol, en = false) => {
  const traducciones = {
    administrador: en ? 'Administrator' : 'Administrador',
    empleado: en ? 'Employee' : 'Empleado',
    cliente: en ? 'Customer' : 'Cliente',
  }

  return traducciones[rol] || rol || (en ? 'No role' : 'Sin rol')
}

const etiquetaEstado = (estado, en = false) => {
  const estilos = {
    pendiente: 'bg-amber-100 text-amber-700',
    confirmado: 'bg-blue-100 text-blue-700',
    enviado: 'bg-purple-100 text-purple-700',
    entregado: 'bg-green-100 text-green-700',
    cancelado: 'bg-red-100 text-red-700',
  }

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        estilos[estado] || 'bg-gray-100 text-gray-600'
      }`}
    >
      {traducirEstado(estado, en)}
    </span>
  )
}

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { user, token, logout } = useAuth()
  const { language } = useLanguage()
  const en = language === 'en'
  const t = (es, english) => (en ? english : es)

  const [seccion, setSeccion] = useState('inicio')
  const [menuAbierto, setMenuAbierto] = useState(false)

  const [pedidos, setPedidos] = useState([])
  const [usuarios, setUsuarios] = useState([])
  const [productos, setProductos] = useState([])

  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const [busquedaPedidos, setBusquedaPedidos] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('todos')

  const [busquedaUsuarios, setBusquedaUsuarios] = useState('')
  const [filtroRol, setFiltroRol] = useState('todos')
  const [filtroActivo, setFiltroActivo] = useState('todos')

  const [pedidoSeleccionado, setPedidoSeleccionado] = useState(null)
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null)
  const [usuarioEditando, setUsuarioEditando] = useState(null)

  const [confirmacion, setConfirmacion] = useState(null)
  const [procesando, setProcesando] = useState(false)

  const [formUsuario, setFormUsuario] = useState({
    nombre: '',
    apellido: '',
    tipo_documento: '',
    numero_documento: '',
    direccion: '',
    telefono: '',
    correo: '',
  })

  const encabezados = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${obtenerToken(token)}`,
  }

  const peticion = useCallback(
    async (ruta, opciones = {}) => {
      const respuesta = await fetch(`${API_URL}${ruta}`, {
        ...opciones,
        headers: {
          ...encabezados,
          ...(opciones.headers || {}),
        },
      })

      if (!respuesta.ok) {
        let detalle = t(
          'Ocurrió un error al procesar la solicitud.',
          'An error occurred while processing the request.'
        )

        try {
          const datos = await respuesta.json()
          detalle = datos.detail || detalle
        } catch {
          // La respuesta no contenía JSON.
        }

        throw new Error(
          typeof detalle === 'string'
            ? detalle
            : t('No se pudo completar la operación.', 'The operation could not be completed.')
        )
      }

      if (respuesta.status === 204) return null

      const texto = await respuesta.text()
      return texto ? JSON.parse(texto) : null
    },
    [token, en]
  )

  const cargarDatos = useCallback(async () => {
    setCargando(true)
    setError('')

    const resultados = await Promise.allSettled([
      peticion('/pedidos/'),
      peticion('/usuarios/'),
      peticion('/productos/admin/todos'),
    ])

    if (resultados[0].status === 'fulfilled') {
      setPedidos(Array.isArray(resultados[0].value) ? resultados[0].value : [])
    } else {
      setPedidos([])
      setError(
        resultados[0].reason?.message ||
          t('No se pudieron cargar los pedidos.', 'Orders could not be loaded.')
      )
    }

    if (resultados[1].status === 'fulfilled') {
      setUsuarios(Array.isArray(resultados[1].value) ? resultados[1].value : [])
    } else {
      setUsuarios([])
      setError((anterior) =>
        anterior
          ? `${anterior} ${t('También hubo un problema cargando los usuarios.', 'There was also a problem loading users.')}`
          : t('No se pudieron cargar los usuarios.', 'Users could not be loaded.')
      )
    }

    if (resultados[2].status === 'fulfilled') {
      setProductos(Array.isArray(resultados[2].value) ? resultados[2].value : [])
    } else {
      setProductos([])
    }

    setCargando(false)
  }, [peticion, en])

  useEffect(() => {
    cargarDatos()
  }, [cargarDatos])

  const pedidosActivos = useMemo(
    () => pedidos.filter((pedido) => pedido.estado !== 'cancelado'),
    [pedidos]
  )

  const totalVentas = useMemo(
    () =>
      pedidosActivos.reduce(
        (total, pedido) => total + Number(pedido.total || 0),
        0
      ),
    [pedidosActivos]
  )

  const pedidosPendientes = pedidos.filter(
    (pedido) => pedido.estado === 'pendiente'
  ).length

  const pedidosEntregados = pedidos.filter(
    (pedido) => pedido.estado === 'entregado'
  ).length

  const productosStockBajo = productos.filter(
    (producto) =>
      producto.stock !== undefined &&
      producto.stock !== null &&
      Number(producto.stock) <= 5
  ).length

  const pedidosFiltrados = useMemo(() => {
    const termino = busquedaPedidos.toLowerCase().trim()

    return pedidos.filter((pedido) => {
      const cliente = nombreCompleto(pedido.usuario).toLowerCase()
      const correo = (pedido.usuario?.correo || '').toLowerCase()
      const coincideBusqueda =
        !termino ||
        String(pedido.id).includes(termino) ||
        cliente.includes(termino) ||
        correo.includes(termino)

      const coincideEstado =
        filtroEstado === 'todos' || pedido.estado === filtroEstado

      return coincideBusqueda && coincideEstado
    })
  }, [pedidos, busquedaPedidos, filtroEstado])

  const usuariosFiltrados = useMemo(() => {
    const termino = busquedaUsuarios.toLowerCase().trim()

    return usuarios.filter((usuario) => {
      const nombre = nombreCompleto(usuario).toLowerCase()
      const correo = (usuario.correo || '').toLowerCase()

      const coincideBusqueda =
        !termino ||
        nombre.includes(termino) ||
        correo.includes(termino) ||
        String(usuario.numero_documento || '').includes(termino)

      const coincideRol =
        filtroRol === 'todos' || usuario.rol === filtroRol

      const activo = usuario.activo !== false
      const coincideActivo =
        filtroActivo === 'todos' ||
        (filtroActivo === 'activos' && activo) ||
        (filtroActivo === 'inactivos' && !activo)

      return coincideBusqueda && coincideRol && coincideActivo
    })
  }, [usuarios, busquedaUsuarios, filtroRol, filtroActivo])

  const estadisticasSemana = useMemo(() => {
    const dias = []

    for (let i = 6; i >= 0; i--) {
      const fecha = new Date()
      fecha.setHours(0, 0, 0, 0)
      fecha.setDate(fecha.getDate() - i)

      const pedidosDia = pedidos.filter((pedido) => {
        if (!pedido.fecha_creacion) return false

        const fechaPedido = new Date(pedido.fecha_creacion)

        return (
          fechaPedido.getFullYear() === fecha.getFullYear() &&
          fechaPedido.getMonth() === fecha.getMonth() &&
          fechaPedido.getDate() === fecha.getDate()
        )
      })

      dias.push({
        nombre: fecha.toLocaleDateString(en ? 'en-CO' : 'es-CO', {
          weekday: 'short',
        }),
        cantidad: pedidosDia.length,
        ventas: pedidosDia
          .filter((pedido) => pedido.estado !== 'cancelado')
          .reduce((total, pedido) => total + Number(pedido.total || 0), 0),
      })
    }

    return dias
  }, [pedidos, en])

  const maxPedidos = Math.max(
    ...estadisticasSemana.map((dia) => dia.cantidad),
    1
  )

  const maxVentas = Math.max(
    ...estadisticasSemana.map((dia) => dia.ventas),
    1
  )

  const formatoFecha = (fecha) => {
    if (!fecha) return t('Sin fecha', 'No date')

    const date = new Date(fecha)

    if (Number.isNaN(date.getTime())) {
      return t('Fecha no disponible', 'Date unavailable')
    }

    return date.toLocaleString(en ? 'en-CO' : 'es-CO', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  const mostrarMensaje = (texto) => {
    setMensaje(texto)
    setTimeout(() => setMensaje(''), 3500)
  }

  const cerrarSesion = async () => {
    try {
      if (logout) await logout()
    } finally {
      navigate('/login')
    }
  }

  const abrirEdicionUsuario = (usuario) => {
    setUsuarioEditando(usuario)

    setFormUsuario({
      nombre: usuario.nombre || '',
      apellido: usuario.apellido || '',
      tipo_documento: usuario.tipo_documento || '',
      numero_documento: usuario.numero_documento || '',
      direccion: usuario.direccion || '',
      telefono: usuario.telefono || '',
      correo: usuario.correo || '',
    })
  }

  const guardarEdicionUsuario = async (e) => {
    e.preventDefault()
    if (!usuarioEditando) return

    setProcesando(true)

    try {
      await peticion(`/usuarios/${usuarioEditando.id}`, {
        method: 'PUT',
        body: JSON.stringify(formUsuario),
      })

      mostrarMensaje(
        t('Los datos del usuario fueron actualizados.', 'User information was updated.')
      )
      setUsuarioEditando(null)
      await cargarDatos()
    } catch (err) {
      mostrarMensaje(err.message)
    } finally {
      setProcesando(false)
    }
  }

  const ejecutarConfirmacion = async () => {
    if (!confirmacion) return

    setProcesando(true)

    try {
      await confirmacion.ejecutar()
      setConfirmacion(null)
      await cargarDatos()
      mostrarMensaje(
        t('La operación se realizó correctamente.', 'The operation was completed successfully.')
      )
    } catch (err) {
      mostrarMensaje(err.message)
    } finally {
      setProcesando(false)
    }
  }

  const confirmarCambioEstadoPedido = (pedido, nuevoEstado) => {
    setConfirmacion({
      titulo: t('Cambiar estado del pedido', 'Change order status'),
      descripcion: t(
        `¿Seguro que deseas cambiar el estado del pedido #${pedido.id} a "${traducirEstado(nuevoEstado, en)}"?`,
        `Are you sure you want to change the status of order #${pedido.id} to "${traducirEstado(nuevoEstado, true)}"?`
      ),
      ejecutar: () =>
        peticion(`/pedidos/${pedido.id}/estado`, {
          method: 'PATCH',
          body: JSON.stringify({ estado: nuevoEstado }),
        }),
    })
  }

  const confirmarCambioRol = (usuario, nuevoRol) => {
    setConfirmacion({
      titulo: t('Cambiar rol del usuario', 'Change user role'),
      descripcion: t(
        `¿Deseas cambiar el rol de ${nombreCompleto(usuario)} a "${traducirRol(nuevoRol, en)}"?`,
        `Do you want to change ${nombreCompleto(usuario, true)}'s role to "${traducirRol(nuevoRol, true)}"?`
      ),
      ejecutar: () =>
        peticion(`/usuarios/${usuario.id}/rol`, {
          method: 'PATCH',
          body: JSON.stringify({ rol: nuevoRol }),
        }),
    })
  }

  const confirmarCambioActivo = (usuario) => {
    const nuevoEstado = usuario.activo === false

    setConfirmacion({
      titulo: nuevoEstado
        ? t('Activar usuario', 'Activate user')
        : t('Desactivar usuario', 'Deactivate user'),
      descripcion: nuevoEstado
        ? t(
            `¿Deseas activar la cuenta de ${nombreCompleto(usuario)}?`,
            `Do you want to activate ${nombreCompleto(usuario, true)}'s account?`
          )
        : t(
            `¿Deseas desactivar la cuenta de ${nombreCompleto(usuario)}? El usuario no podrá utilizar su cuenta mientras esté desactivada.`,
            `Do you want to deactivate ${nombreCompleto(usuario, true)}'s account? The user will not be able to use their account while it is deactivated.`
          ),
      ejecutar: () =>
        peticion(`/usuarios/${usuario.id}/estado`, {
          method: 'PATCH',
          body: JSON.stringify({ activo: nuevoEstado }),
        }),
    })
  }

  const confirmarEliminarUsuario = (usuario) => {
    setConfirmacion({
      titulo: t('Eliminar usuario', 'Delete user'),
      descripcion: t(
        `¿Estás seguro de eliminar a ${nombreCompleto(usuario)}? Esta acción no se puede deshacer. Si tiene pedidos registrados, el sistema no permitirá eliminarlo.`,
        `Are you sure you want to delete ${nombreCompleto(usuario, true)}? This action cannot be undone. If the user has registered orders, the system will not allow deletion.`
      ),
      ejecutar: () =>
        peticion(`/usuarios/${usuario.id}`, {
          method: 'DELETE',
        }),
    })
  }

  const opciones = [
    {
      id: 'inicio',
      nombre: t('Dashboard', 'Dashboard'),
      icono: LayoutDashboard,
    },
    {
      id: 'pedidos',
      nombre: t('Pedidos', 'Orders'),
      icono: ShoppingBag,
    },
    {
      id: 'productos',
      nombre: t('Productos', 'Products'),
      icono: Package,
    },
    {
      id: 'servicios',
      nombre: t('Servicios', 'Services'),
      icono: BriefcaseBusiness,
    },
    {
      id: 'usuarios',
      nombre: t('Usuarios', 'Users'),
      icono: Users,
    },
  ]

  const tarjetaEstadistica = (titulo, valor, icono, descripcion) => {
    const Icono = icono

    return (
      <div className="rounded-2xl border border-[#e8e0d7] bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-[#85796f]">{titulo}</p>
            <p className="mt-2 text-2xl font-bold text-[#493a32]">{valor}</p>
          </div>
          <div className="rounded-xl bg-[#eaf3f8] p-3 text-[#648ba2]">
            <Icono size={23} />
          </div>
        </div>
        <p className="mt-3 text-xs text-[#9b8d82]">{descripcion}</p>
      </div>
    )
  }

  const renderDashboard = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#493a32]">Dashboard</h2>
        <p className="mt-1 text-sm text-[#8d8076]">
          {t(
            'Resumen general de tu tienda Dreamy Beauty.',
            'Overview of your Dreamy Beauty store.'
          )}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tarjetaEstadistica(
          t('Ventas registradas', 'Recorded sales'),
          formatoPrecio(totalVentas),
          CircleDollarSign,
          t('Suma de pedidos que no están cancelados', 'Total of orders that are not cancelled')
        )}

        {tarjetaEstadistica(
          t('Total de pedidos', 'Total orders'),
          pedidos.length,
          ShoppingBag,
          t('Todos los pedidos registrados', 'All registered orders')
        )}

        {tarjetaEstadistica(
          t('Pedidos pendientes', 'Pending orders'),
          pedidosPendientes,
          Clock,
          t('Pedidos que necesitan atención', 'Orders that need attention')
        )}

        {tarjetaEstadistica(
          t('Pedidos entregados', 'Delivered orders'),
          pedidosEntregados,
          PackageCheck,
          t('Pedidos que ya fueron entregados', 'Orders that have been delivered')
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {tarjetaEstadistica(
          t('Productos registrados', 'Registered products'),
          productos.length,
          Package,
          t('Productos obtenidos desde el backend', 'Products retrieved from the backend')
        )}

        {tarjetaEstadistica(
          t('Stock bajo', 'Low stock'),
          productosStockBajo,
          AlertTriangle,
          t('Productos con 5 unidades o menos', 'Products with 5 units or fewer')
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-[#e8e0d7] bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-[#493a32]">
                {t('Pedidos de la semana', 'Orders this week')}
              </h3>
              <p className="text-xs text-[#9b8d82]">
                {t('Cantidad de pedidos por día', 'Number of orders per day')}
              </p>
            </div>
            <ClipboardList className="text-[#789eb2]" />
          </div>

          <div className="flex h-44 items-end justify-between gap-2">
            {estadisticasSemana.map((dia, index) => (
              <div key={index} className="flex h-full flex-1 flex-col justify-end">
                <span className="mb-1 text-center text-xs text-[#8d8076]">
                  {dia.cantidad}
                </span>
                <div
                  className="w-full rounded-t-lg bg-[#a9c9d9] transition-all"
                  style={{
                    height: `${Math.max((dia.cantidad / maxPedidos) * 115, 4)}px`,
                  }}
                />
                <span className="mt-2 text-center text-xs capitalize text-[#8d8076]">
                  {dia.nombre}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#e8e0d7] bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-[#493a32]">
                {t('Ventas de la semana', 'Sales this week')}
              </h3>
              <p className="text-xs text-[#9b8d82]">
                {t('Valor de pedidos no cancelados', 'Value of non-cancelled orders')}
              </p>
            </div>
            <TrendingUp className="text-[#789eb2]" />
          </div>

          <div className="flex h-44 items-end justify-between gap-2">
            {estadisticasSemana.map((dia, index) => (
              <div key={index} className="flex h-full flex-1 flex-col justify-end">
                <span className="mb-1 text-center text-[10px] text-[#8d8076]">
                  {dia.ventas > 0 ? `${Math.round(dia.ventas / 1000)}k` : '0'}
                </span>
                <div
                  className="w-full rounded-t-lg bg-[#d8c3b2] transition-all"
                  style={{
                    height: `${Math.max((dia.ventas / maxVentas) * 115, 4)}px`,
                  }}
                />
                <span className="mt-2 text-center text-xs capitalize text-[#8d8076]">
                  {dia.nombre}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#e8e0d7] bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-[#493a32]">
              {t('Pedidos recientes', 'Recent orders')}
            </h3>
            <p className="text-xs text-[#9b8d82]">
              {t('Últimos pedidos recibidos en la tienda', 'Latest orders received by the store')}
            </p>
          </div>

          <button
            onClick={() => setSeccion('pedidos')}
            className="flex items-center gap-1 text-sm font-semibold text-[#789eb2] hover:text-[#493a32]"
          >
            {t('Ver todos', 'View all')} <ChevronRight size={17} />
          </button>
        </div>

        {pedidos.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#9b8d82]">
            {t('Todavía no hay pedidos registrados.', 'There are no registered orders yet.')}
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
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#faf8f5] p-4"
                >
                  <div>
                    <p className="font-semibold text-[#493a32]">
                      {t('Pedido', 'Order')} #{pedido.id}
                    </p>
                    <p className="text-xs text-[#8d8076]">
                      {nombreCompleto(pedido.usuario, en)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-[#493a32]">
                      {formatoPrecio(pedido.total)}
                    </span>
                    {etiquetaEstado(pedido.estado, en)}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  )

  const renderPedidos = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#493a32]">
          {t('Pedidos', 'Orders')}
        </h2>
        <p className="mt-1 text-sm text-[#8d8076]">
          {t('Consulta los pedidos y administra sus estados.', 'View orders and manage their statuses.')}
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-[#e8e0d7] bg-white p-4 shadow-sm md:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a4978c]"
          />
          <input
            value={busquedaPedidos}
            onChange={(e) => setBusquedaPedidos(e.target.value)}
            placeholder={t(
              'Buscar por pedido, cliente o correo...',
              'Search by order, customer or email...'
            )}
            className="w-full rounded-xl border border-[#e8e0d7] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#8eafc1]"
          />
        </div>

        <div className="relative md:w-56">
          <Filter
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a4978c]"
          />
          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className="w-full appearance-none rounded-xl border border-[#e8e0d7] bg-white py-3 pl-10 pr-9 text-sm capitalize outline-none focus:border-[#8eafc1]"
          >
            <option value="todos">{t('Todos los estados', 'All statuses')}</option>
            {ESTADOS_PEDIDO.map((estado) => (
              <option key={estado} value={estado}>
                {traducirEstado(estado, en)}
              </option>
            ))}
          </select>
          <ChevronDown
            size={16}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#a4978c]"
          />
        </div>
      </div>

      <div className="space-y-4">
        {pedidosFiltrados.length === 0 ? (
          <div className="rounded-2xl border border-[#e8e0d7] bg-white p-10 text-center text-sm text-[#9b8d82]">
            {t('No se encontraron pedidos.', 'No orders were found.')}
          </div>
        ) : (
          pedidosFiltrados.map((pedido) => (
            <div
              key={pedido.id}
              className="rounded-2xl border border-[#e8e0d7] bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-bold text-[#493a32]">
                    {t('Pedido', 'Order')} #{pedido.id}
                  </p>
                  <p className="mt-1 text-sm text-[#8d8076]">
                    {nombreCompleto(pedido.usuario, en)}
                  </p>
                  <p className="mt-1 text-xs text-[#a4978c]">
                    {formatoFecha(pedido.fecha_creacion)}
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-bold text-[#493a32]">
                    {formatoPrecio(pedido.total)}
                  </p>
                  <div className="mt-2">
                    {etiquetaEstado(pedido.estado, en)}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#f0ebe6] pt-4">
                <button
                  onClick={() => setPedidoSeleccionado(pedido)}
                  className="flex items-center gap-2 rounded-xl bg-[#eaf3f8] px-4 py-2.5 text-sm font-semibold text-[#587f96] hover:bg-[#dcebf3]"
                >
                  <Eye size={17} /> {t('Ver detalles', 'View details')}
                </button>

                <div className="flex items-center gap-2">
                  <select
                    value={pedido.estado || 'pendiente'}
                    onChange={(e) =>
                      confirmarCambioEstadoPedido(pedido, e.target.value)
                    }
                    className="max-w-44 rounded-xl border border-[#e8e0d7] bg-white px-3 py-2.5 text-sm capitalize text-[#493a32] outline-none focus:border-[#8eafc1]"
                  >
                    {ESTADOS_PEDIDO.map((estado) => (
                      <option key={estado} value={estado}>
                        {traducirEstado(estado, en)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )

  
const renderUsuarios = () => (
  <div className="space-y-6">
    <div>
      <h2 className="text-2xl font-bold text-[#493a32]">
        {t('Usuarios', 'Users')}
      </h2>
      <p className="mt-1 text-sm text-[#8d8076]">
        {t(
          'Administra clientes, empleados y administradores desde un solo lugar.',
          'Manage customers, employees and administrators in one place.'
        )}
      </p>
    </div>

    {/* CREACIÓN DE USUARIOS Y ADMINISTRACIÓN DE PERMISOS */}
    <GestionUsuariosAdmin />

    {/* ESTADÍSTICAS */}
    <div className="grid gap-4 sm:grid-cols-3">
      {tarjetaEstadistica(
        t('Total de usuarios', 'Total users'),
        usuarios.length,
        Users,
        t('Cuentas registradas', 'Registered accounts')
      )}

      {tarjetaEstadistica(
        t('Usuarios activos', 'Active users'),
        usuarios.filter((u) => u.activo !== false).length,
        UserCheck,
        t('Cuentas habilitadas', 'Enabled accounts')
      )}

      {tarjetaEstadistica(
        t('Empleados', 'Employees'),
        usuarios.filter((u) => u.rol === 'empleado').length,
        ShieldCheck,
        t('Usuarios con rol de empleado', 'Users with the employee role')
      )}
    </div>

    {/* FILTROS */}
    <div className="flex flex-col gap-3 rounded-2xl border border-[#e8e0d7] bg-white p-4 shadow-sm lg:flex-row">
      <div className="relative flex-1">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a4978c]"
        />
        <input
          value={busquedaUsuarios}
          onChange={(e) => setBusquedaUsuarios(e.target.value)}
          placeholder={t(
            'Buscar por nombre, correo o documento...',
            'Search by name, email or document...'
          )}
          className="w-full rounded-xl border border-[#e8e0d7] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#8eafc1]"
        />
      </div>

      <select
        value={filtroRol}
        onChange={(e) => setFiltroRol(e.target.value)}
        className="rounded-xl border border-[#e8e0d7] bg-white px-4 py-3 text-sm capitalize outline-none focus:border-[#8eafc1] lg:w-48"
      >
        <option value="todos">{t('Todos los roles', 'All roles')}</option>
        {ROLES.map((rol) => (
          <option key={rol} value={rol}>
            {traducirRol(rol, en)}
          </option>
        ))}
      </select>

      <select
        value={filtroActivo}
        onChange={(e) => setFiltroActivo(e.target.value)}
        className="rounded-xl border border-[#e8e0d7] bg-white px-4 py-3 text-sm outline-none focus:border-[#8eafc1] lg:w-44"
      >
        <option value="todos">{t('Todos', 'All')}</option>
        <option value="activos">{t('Activos', 'Active')}</option>
        <option value="inactivos">{t('Inactivos', 'Inactive')}</option>
      </select>
    </div>

    {/* TABLA DE USUARIOS */}
    <div className="overflow-hidden rounded-2xl border border-[#e8e0d7] bg-white shadow-sm">
      {usuariosFiltrados.length === 0 ? (
        <p className="p-10 text-center text-sm text-[#9b8d82]">
          {t('No se encontraron usuarios.', 'No users were found.')}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-[#f7f4f0] text-xs uppercase text-[#8d8076]">
              <tr>
                <th className="px-5 py-4">{t('Usuario', 'User')}</th>
                <th className="px-5 py-4">{t('Rol', 'Role')}</th>
                <th className="px-5 py-4">{t('Estado', 'Status')}</th>
                <th className="px-5 py-4">{t('Contacto', 'Contact')}</th>
                <th className="px-5 py-4 text-right">{t('Acciones', 'Actions')}</th>
              </tr>
            </thead>

            <tbody>
              {usuariosFiltrados.map((usuario) => (
                <tr
                  key={usuario.id}
                  className="border-t border-[#f0ebe6] hover:bg-[#fdfcfb]"
                >
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[#493a32]">
                      {nombreCompleto(usuario, en)}
                    </p>
                    <p className="text-xs text-[#9b8d82]">
                      ID: {usuario.id}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-full bg-[#eaf3f8] px-3 py-1 text-xs font-semibold capitalize text-[#587f96]">
                      {traducirRol(usuario.rol, en)}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    {usuario.activo === false ? (
                      <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                        {t('Inactivo', 'Inactive')}
                      </span>
                    ) : (
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                        {t('Activo', 'Active')}
                      </span>
                    )}
                  </td>

                  <td className="px-5 py-4 text-[#8d8076]">
                    {usuario.correo}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        title={t('Ver detalles', 'View details')}
                        onClick={() => setUsuarioSeleccionado(usuario)}
                        className="rounded-lg bg-[#eaf3f8] p-2 text-[#587f96] hover:bg-[#dcebf3]"
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        title={t('Editar usuario', 'Edit user')}
                        onClick={() => abrirEdicionUsuario(usuario)}
                        className="rounded-lg bg-[#f5eee7] p-2 text-[#94765e] hover:bg-[#eee2d6]"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        title={t('Cambiar rol', 'Change role')}
                        onClick={() =>
                          setUsuarioSeleccionado({
                            ...usuario,
                            modoRol: true,
                          })
                        }
                        className="rounded-lg bg-purple-50 p-2 text-purple-700 hover:bg-purple-100"
                      >
                        <ShieldCheck size={17} />
                      </button>

                      <button
                        title={
                          usuario.activo === false
                            ? t('Activar usuario', 'Activate user')
                            : t('Desactivar usuario', 'Deactivate user')
                        }
                        onClick={() => confirmarCambioActivo(usuario)}
                        className="rounded-lg bg-amber-50 p-2 text-amber-700 hover:bg-amber-100"
                      >
                        {usuario.activo === false ? (
                          <UserCheck size={17} />
                        ) : (
                          <UserX size={17} />
                        )}
                      </button>

                      <button
                        title={t('Eliminar usuario', 'Delete user')}
                        onClick={() => confirmarEliminarUsuario(usuario)}
                        className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  </div>
)


  const contenido = () => {
    switch (seccion) {
      case 'pedidos':
        return renderPedidos()
      case 'productos':
        return <ProductosAdmin />
      case 'servicios':
        return <ServiciosAdmin />
      case 'usuarios':
        return renderUsuarios()
      default:
        return renderDashboard()
    }
  }

  return (
    <div className="min-h-screen bg-[#f8f6f2] text-[#493a32]">
      <div className="flex min-h-screen">
        {menuAbierto && (
          <button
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
                {t('Panel administrativo', 'Admin panel')}
              </p>
            </div>

            <button
              onClick={() => setMenuAbierto(false)}
              className="rounded-lg p-2 text-[#8d8076] hover:bg-[#f7f4f0] lg:hidden"
            >
              <X size={20} />
            </button>
          </div>

          <div className="px-4 py-6">
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-[#b1a59b]">
              {t('Menú principal', 'Main menu')}
            </p>

            <nav className="space-y-1">
              {opciones.map((opcion) => {
                const Icono = opcion.icono
                const activo = seccion === opcion.id

                return (
                  <button
                    key={opcion.id}
                    onClick={() => {
                      setSeccion(opcion.id)
                      setMenuAbierto(false)
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                      activo
                        ? 'bg-[#eaf3f8] text-[#587f96]'
                        : 'text-[#81746a] hover:bg-[#f8f6f2]'
                    }`}
                  >
                    <Icono size={19} />
                    {opcion.nombre}
                    {activo && <ChevronRight size={17} className="ml-auto" />}
                  </button>
                )
              })}
            </nav>
          </div>

          <div className="mt-auto border-t border-[#f0ebe6] p-4">
            <div className="mb-4 rounded-xl bg-[#f8f6f2] p-3">
              <p className="truncate text-sm font-semibold">
                {nombreCompleto(user, en)}
              </p>
              <p className="mt-1 text-xs capitalize text-[#9b8d82]">
                {traducirRol(user?.role || user?.rol || 'administrador', en)}
              </p>
            </div>

            <button
              onClick={() => navigate('/catalogo')}
              className="mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#587f96] hover:bg-[#eaf3f8]"
            >
              <Store size={19} />
              {t('Visitar tienda', 'Visit store')}
            </button>

            <button
              onClick={cerrarSesion}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
            >
              <LogOut size={19} />
              {t('Cerrar sesión', 'Log out')}
            </button>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#e8e0d7] bg-white/95 px-4 backdrop-blur md:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMenuAbierto(true)}
                className="rounded-lg p-2 text-[#493a32] hover:bg-[#f8f6f2] lg:hidden"
              >
                <Menu size={22} />
              </button>

              <div>
                <h2 className="font-bold text-[#493a32]">
                  {opciones.find((opcion) => opcion.id === seccion)?.nombre}
                </h2>
                <p className="hidden text-xs text-[#9b8d82] sm:block">
                  {t('Administración de Dreamy Beauty', 'Dreamy Beauty administration')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={cargarDatos}
                disabled={cargando}
                title={t('Actualizar información', 'Refresh information')}
                className="rounded-xl border border-[#e8e0d7] p-2.5 text-[#789eb2] hover:bg-[#eaf3f8] disabled:opacity-50"
              >
                <RefreshCw
                  size={18}
                  className={cargando ? 'animate-spin' : ''}
                />
              </button>

              <button
                onClick={() => navigate('/catalogo')}
                className="hidden items-center gap-2 rounded-xl bg-[#789eb2] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#638ba2] sm:flex"
              >
                <Store size={17} />
                {t('Visitar tienda', 'Visit store')}
              </button>
            </div>
          </header>

          <div className="p-4 md:p-8">
            {error && (
              <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                <AlertTriangle size={19} className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold">
                    {t(
                      'Algunos datos no se pudieron cargar',
                      'Some information could not be loaded'
                    )}
                  </p>
                  <p className="mt-1">{error}</p>
                </div>
              </div>
            )}

            {mensaje && (
              <div className="mb-5 rounded-xl border border-[#d5e8d8] bg-[#eff8f0] px-4 py-3 text-sm text-[#42734a]">
                {mensaje}
              </div>
            )}

            {cargando ? (
              <div className="flex min-h-64 items-center justify-center">
                <div className="flex items-center gap-3 text-sm text-[#8d8076]">
                  <RefreshCw size={20} className="animate-spin" />
                  {t('Cargando información...', 'Loading information...')}
                </div>
              </div>
            ) : (
              contenido()
            )}
          </div>
        </main>
      </div>


      {/* DETALLES DEL PEDIDO */}
      {pedidoSeleccionado && (() => {
        const detalles = pedidoSeleccionado.detalles || []

        const subtotalCalculado = detalles.reduce((total, detalle) => {
          const precio = Number(
            detalle.precio_unitario ?? detalle.precio ?? detalle.price ?? 0
          )
          const cantidad = Number(detalle.cantidad || 0)
          return total + precio * cantidad
        }, 0)

        const costoEnvio = Number(pedidoSeleccionado.costo_envio || 0)
        const totalPedido = Number(pedidoSeleccionado.total || 0)

        const subtotal = pedidoSeleccionado.subtotal !== undefined &&
          pedidoSeleccionado.subtotal !== null
          ? Number(pedidoSeleccionado.subtotal)
          : subtotalCalculado

        const metodoPago = {
          tarjeta: t('Tarjeta débito/crédito', 'Debit/credit card'),
          pse: 'PSE',
          transferencia: t('Transferencia bancaria', 'Bank transfer'),
        }

        const estadoPago = {
          aprobado: t('Aprobado', 'Approved'),
          pendiente: t('Pendiente', 'Pending'),
          rechazado: t('Rechazado', 'Rejected'),
        }

        return (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">

              {/* ENCABEZADO */}
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-[#493a32]">
                    {t('Pedido', 'Order')} #{pedidoSeleccionado.id}
                  </h3>
                  <p className="mt-1 text-xs text-[#9b8d82]">
                    {formatoFecha(pedidoSeleccionado.fecha_creacion)}
                  </p>
                </div>

                <button
                  onClick={() => setPedidoSeleccionado(null)}
                  className="rounded-lg p-2 hover:bg-[#f8f6f2]"
                >
                  <X size={20} />
                </button>
              </div>

              {/* INFORMACIÓN DEL CLIENTE */}
              <div className="rounded-xl bg-[#f8f6f2] p-4">
                <h4 className="mb-3 font-semibold text-[#493a32]">
                  {t('Información del cliente', 'Customer information')}
                </h4>

                <div className="grid gap-3 text-sm sm:grid-cols-2">
                  <p>
                    <span className="text-[#9b8d82]">{t('Nombre:', 'Name:')}</span>
                    <br />
                    {nombreCompleto(pedidoSeleccionado.usuario, en)}
                  </p>

                  <p>
                    <span className="text-[#9b8d82]">{t('Correo:', 'Email:')}</span>
                    <br />
                    {pedidoSeleccionado.usuario?.correo || t('No registrado', 'Not registered')}
                  </p>

                  <p>
                    <span className="text-[#9b8d82]">{t('Teléfono:', 'Phone:')}</span>
                    <br />
                    {pedidoSeleccionado.telefono_contacto ||
                      pedidoSeleccionado.usuario?.telefono ||
                      t('No registrado', 'Not registered')}
                  </p>

                  <p>
                    <span className="text-[#9b8d82]">{t('Documento:', 'Document:')}</span>
                    <br />
                    {pedidoSeleccionado.usuario?.tipo_documento || ''}{' '}
                    {pedidoSeleccionado.usuario?.numero_documento ||
                      t('No registrado', 'Not registered')}
                  </p>
                </div>
              </div>

              {/* INFORMACIÓN DE ENTREGA */}
              <div className="mt-5 rounded-xl border border-[#eee8e1] p-4">
                <div className="mb-3 flex items-center gap-2">
                  <MapPin size={19} className="text-[#789eb2]" />
                  <h4 className="font-semibold text-[#493a32]">
                    {t('Información de entrega', 'Delivery information')}
                  </h4>
                </div>

                <div className="grid gap-3 text-sm sm:grid-cols-2">
                  <p className="sm:col-span-2">
                    <span className="text-[#9b8d82]">{t('Dirección:', 'Address:')}</span>
                    <br />
                    {pedidoSeleccionado.direccion_entrega ||
                      pedidoSeleccionado.usuario?.direccion ||
                      t('No registrada', 'Not registered')}
                  </p>

                  <p>
                    <span className="text-[#9b8d82]">{t('Ciudad:', 'City:')}</span>
                    <br />
                    {pedidoSeleccionado.ciudad || t('No registrada', 'Not registered')}
                  </p>

                  <p>
                    <span className="text-[#9b8d82]">{t('Departamento:', 'Department:')}</span>
                    <br />
                    {pedidoSeleccionado.departamento || t('No registrado', 'Not registered')}
                  </p>
                </div>
              </div>

              {/* PRODUCTOS */}
              <div className="mt-5">
                <h4 className="mb-3 font-semibold text-[#493a32]">
                  {t('Productos del pedido', 'Order products')}
                </h4>

                {detalles.length === 0 ? (
                  <p className="rounded-xl bg-[#f8f6f2] p-4 text-sm text-[#9b8d82]">
                    {t(
                      'No hay detalles disponibles para este pedido.',
                      'No details are available for this order.'
                    )}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {detalles.map((detalle, index) => {
                      const precioUnitario = Number(
                        detalle.precio_unitario ?? detalle.precio ?? detalle.price ?? 0
                      )
                      const cantidad = Number(detalle.cantidad || 0)

                      return (
                        <div
                          key={detalle.id || index}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[#eee8e1] p-4"
                        >
                          <div>
                            <p className="font-semibold text-[#493a32]">
                              {detalle.producto_nombre ||
                                detalle.nombre_producto ||
                                `${t('Producto', 'Product')} #${detalle.producto_id}`}
                            </p>

                            <p className="mt-1 text-xs text-[#9b8d82]">
                              {t('Cantidad:', 'Quantity:')} {cantidad}
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="text-sm font-semibold text-[#493a32]">
                              {formatoPrecio(precioUnitario * cantidad)}
                            </p>
                            <p className="text-xs text-[#9b8d82]">
                              {formatoPrecio(precioUnitario)} {t('c/u', 'each')}
                            </p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* INFORMACIÓN DEL PAGO */}
              <div className="mt-5 rounded-xl bg-[#f8f6f2] p-4">
                <div className="mb-3 flex items-center gap-2">
                  <ShieldCheck size={19} className="text-[#789eb2]" />
                  <h4 className="font-semibold text-[#493a32]">
                    {t('Información del pago', 'Payment information')}
                  </h4>
                </div>

                <div className="grid gap-3 text-sm sm:grid-cols-2">
                  <p>
                    <span className="text-[#9b8d82]">{t('Método de pago:', 'Payment method:')}</span>
                    <br />
                    <span className="font-semibold text-[#493a32]">
                      {metodoPago[pedidoSeleccionado.metodo_pago] ||
                        pedidoSeleccionado.metodo_pago ||
                        t('No registrado', 'Not registered')}
                    </span>
                  </p>

                  <p>
                    <span className="text-[#9b8d82]">{t('Estado del pago:', 'Payment status:')}</span>
                    <br />
                    <span className="font-semibold text-[#493a32]">
                      {estadoPago[pedidoSeleccionado.estado_pago] ||
                        pedidoSeleccionado.estado_pago ||
                        t('No registrado', 'Not registered')}
                    </span>
                  </p>
                </div>
              </div>

              {/* RESUMEN ECONÓMICO */}
              <div className="mt-5 rounded-xl border border-[#eee8e1] p-4">
                <h4 className="mb-4 font-semibold text-[#493a32]">
                  {t('Resumen del pedido', 'Order summary')}
                </h4>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-[#9b8d82]">
                      {t('Subtotal de productos', 'Products subtotal')}
                    </span>
                    <span className="font-medium text-[#493a32]">
                      {formatoPrecio(subtotal)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-[#9b8d82]">
                      {t('Costo de envío', 'Shipping cost')}
                    </span>
                    <span className="font-medium text-[#493a32]">
                      {costoEnvio === 0
                        ? t('Gratis', 'Free')
                        : formatoPrecio(costoEnvio)}
                    </span>
                  </div>

                  <div className="border-t border-[#eee8e1] pt-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-semibold text-[#493a32]">
                        {t('Total del pedido', 'Order total')}
                      </span>
                      <span className="text-xl font-bold text-[#493a32]">
                        {formatoPrecio(totalPedido)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ESTADO DEL PEDIDO */}
              <div className="mt-5 flex items-center justify-between border-t border-[#eee8e1] pt-4">
                <div>
                  <p className="mb-1 text-sm text-[#9b8d82]">
                    {t('Estado del pedido', 'Order status')}
                  </p>
                  {etiquetaEstado(pedidoSeleccionado.estado, en)}
                </div>
              </div>

              <button
                onClick={() => setPedidoSeleccionado(null)}
                className="mt-6 w-full rounded-xl bg-[#789eb2] py-3 font-semibold text-white hover:bg-[#638ba2]"
              >
                {t('Cerrar detalles', 'Close details')}
              </button>
            </div>
          </div>
        )
      })()}


      {/* DETALLES Y CAMBIO DE ROL */}
      {usuarioSeleccionado && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-xl font-bold text-[#493a32]">
                {usuarioSeleccionado.modoRol
                  ? t('Administrar rol', 'Manage role')
                  : t('Información del usuario', 'User information')}
              </h3>
              <button
                onClick={() => setUsuarioSeleccionado(null)}
                className="rounded-lg p-2 hover:bg-[#f8f6f2]"
              >
                <X size={20} />
              </button>
            </div>

            {usuarioSeleccionado.modoRol ? (
              <div>
                <p className="mb-4 text-sm text-[#8d8076]">
                  {t('Selecciona el nuevo rol para', 'Select the new role for')}{' '}
                  <strong>{nombreCompleto(usuarioSeleccionado, en)}</strong>.
                </p>

                <div className="space-y-2">
                  {ROLES.map((rol) => (
                    <button
                      key={rol}
                      disabled={usuarioSeleccionado.rol === rol}
                      onClick={() => {
                        const usuario = usuarioSeleccionado
                        setUsuarioSeleccionado(null)
                        confirmarCambioRol(usuario, rol)
                      }}
                      className={`flex w-full items-center justify-between rounded-xl border p-4 text-left text-sm font-semibold capitalize ${
                        usuarioSeleccionado.rol === rol
                          ? 'border-[#9dbaca] bg-[#eaf3f8] text-[#587f96]'
                          : 'border-[#e8e0d7] hover:bg-[#f8f6f2]'
                      }`}
                    >
                      {traducirRol(rol, en)}
                      {usuarioSeleccionado.rol === rol && (
                        <CheckCircle size={18} />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-xs text-[#9b8d82]">
                    {t('Nombre completo', 'Full name')}
                  </p>
                  <p className="font-semibold">
                    {nombreCompleto(usuarioSeleccionado, en)}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Mail size={17} className="text-[#789eb2]" />
                  {usuarioSeleccionado.correo || t('Sin correo', 'No email')}
                </div>

                <div className="flex items-center gap-3">
                  <Phone size={17} className="text-[#789eb2]" />
                  {usuarioSeleccionado.telefono || t('Sin teléfono', 'No phone')}
                </div>

                <div className="flex items-center gap-3">
                  <MapPin size={17} className="text-[#789eb2]" />
                  {usuarioSeleccionado.direccion || t('Sin dirección', 'No address')}
                </div>

                <div className="flex items-center gap-3">
                  <FileText size={17} className="text-[#789eb2]" />
                  {usuarioSeleccionado.tipo_documento || ''}{' '}
                  {usuarioSeleccionado.numero_documento ||
                    t('Sin documento', 'No document')}
                </div>

                <div className="flex items-center justify-between rounded-xl bg-[#f8f6f2] p-4">
                  <div>
                    <p className="text-xs text-[#9b8d82]">{t('Rol', 'Role')}</p>
                    <p className="font-semibold capitalize">
                      {traducirRol(usuarioSeleccionado.rol, en)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#9b8d82]">
                      {t('Estado', 'Status')}
                    </p>
                    <p className="font-semibold">
                      {usuarioSeleccionado.activo === false
                        ? t('Inactivo', 'Inactive')
                        : t('Activo', 'Active')}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={() => setUsuarioSeleccionado(null)}
              className="mt-6 w-full rounded-xl bg-[#789eb2] py-3 font-semibold text-white hover:bg-[#638ba2]"
            >
              {t('Cerrar', 'Close')}
            </button>
          </div>
        </div>
      )}

      {/* EDITAR USUARIO */}
      {usuarioEditando && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={guardarEdicionUsuario}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-xl font-bold text-[#493a32]">
                {t('Editar usuario', 'Edit user')}
              </h3>
              <button
                type="button"
                onClick={() => setUsuarioEditando(null)}
                className="rounded-lg p-2 hover:bg-[#f8f6f2]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ['nombre', t('Nombre', 'First name')],
                ['apellido', t('Apellido', 'Last name')],
                ['tipo_documento', t('Tipo de documento', 'Document type')],
                ['numero_documento', t('Número de documento', 'Document number')],
                ['telefono', t('Teléfono', 'Phone')],
                ['correo', t('Correo electrónico', 'Email address')],
                ['direccion', t('Dirección', 'Address')],
              ].map(([campo, etiqueta]) => (
                <label
                  key={campo}
                  className={`text-sm font-medium text-[#6f6258] ${
                    campo === 'direccion' ? 'sm:col-span-2' : ''
                  }`}
                >
                  {etiqueta}
                  <input
                    required={['nombre', 'apellido', 'correo'].includes(campo)}
                    type="text"
                    value={formUsuario[campo]}
                    onChange={(e) =>
                      setFormUsuario((anterior) => ({
                        ...anterior,
                        [campo]: e.target.value,
                      }))
                    }
                    maxLength={
                      campo === 'nombre' || campo === 'apellido'
                        ? 50
                        : campo === 'correo'
                          ? 100
                          : campo === 'telefono'
                            ? 15
                            : campo === 'numero_documento'
                              ? 20
                              : campo === 'direccion'
                                ? 120
                                : 50
                    }
                    className="mt-2 w-full rounded-xl border border-[#e8e0d7] px-4 py-3 text-sm font-normal text-[#493a32] outline-none focus:border-[#8eafc1]"
                  />
                </label>
              ))}
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setUsuarioEditando(null)}
                className="flex-1 rounded-xl border border-[#e8e0d7] py-3 text-sm font-semibold text-[#81746a] hover:bg-[#f8f6f2]"
              >
                {t('Cancelar', 'Cancel')}
              </button>

              <button
                type="submit"
                disabled={procesando}
                className="flex-1 rounded-xl bg-[#789eb2] py-3 text-sm font-semibold text-white hover:bg-[#638ba2] disabled:opacity-50"
              >
                {procesando
                  ? t('Guardando...', 'Saving...')
                  : t('Guardar cambios', 'Save changes')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CONFIRMAR ACCIONES */}
      {confirmacion && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <AlertTriangle size={25} />
            </div>

            <h3 className="text-xl font-bold text-[#493a32]">
              {confirmacion.titulo}
            </h3>

            <p className="mt-3 text-sm leading-6 text-[#81746a]">
              {confirmacion.descripcion}
            </p>

            <div className="mt-6 flex gap-3">
              <button
                disabled={procesando}
                onClick={() => setConfirmacion(null)}
                className="flex-1 rounded-xl border border-[#e8e0d7] py-3 text-sm font-semibold text-[#81746a] hover:bg-[#f8f6f2]"
              >
                {t('Cancelar', 'Cancel')}
              </button>

              <button
                disabled={procesando}
                onClick={ejecutarConfirmacion}
                className="flex-1 rounded-xl bg-[#789eb2] py-3 text-sm font-semibold text-white hover:bg-[#638ba2] disabled:opacity-50"
              >
                {procesando
                  ? t('Procesando...', 'Processing...')
                  : t('Sí, confirmar', 'Yes, confirm')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
