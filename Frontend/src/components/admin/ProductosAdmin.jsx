
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Plus, Search, Pencil, Trash2, RefreshCw, Package, X,
  Image as ImageIcon, Power, AlertTriangle, CheckCircle2,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
).replace(/\/$/, '')

const formularioInicial = {
  nombre: '',
  categoria: '',
  precio: '',
  imagen: '',
  descripcion: '',
  stock: '0',
}

const LIMITES = {
  nombre: 50,
  categoria: 30,
  imagen: 500,
  descripcion: 250,
}

function formatoPrecio(valor) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(Number(valor || 0))
}

function ContadorCaracteres({ valor, limite, en }) {
  const alcanzado = valor.length >= limite

  return (
    <div className="mt-1 flex min-h-4 items-center justify-between gap-2">
      <span className={`text-xs ${alcanzado ? 'font-medium text-amber-600' : 'text-transparent'}`}>
        {alcanzado
          ? (en ? 'Character limit reached.' : 'Has alcanzado el límite de caracteres.')
          : ' '}
      </span>

      <span className={`shrink-0 text-xs ${alcanzado ? 'font-semibold text-amber-600' : 'text-[#A38B79]'}`}>
        {valor.length}/{limite}
      </span>
    </div>
  )
}

export default function ProductosAdmin() {
  const { token } = useAuth()
  const { language } = useLanguage()
  const en = language === 'en'

  const t = useCallback(
    (es, english) => (en ? english : es),
    [en]
  )

  const [productos, setProductos] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('todos')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const [modalAbierto, setModalAbierto] = useState(false)
  const [productoEditar, setProductoEditar] = useState(null)
  const [formulario, setFormulario] = useState(formularioInicial)
  const [guardando, setGuardando] = useState(false)

  const [productoEliminar, setProductoEliminar] = useState(null)
  const [eliminando, setEliminando] = useState(false)

  const cargarProductos = useCallback(async () => {
    if (!token) {
      setError(t('No se encontró una sesión activa.', 'No active session was found.'))
      setCargando(false)
      return
    }

    setCargando(true)
    setError('')

    try {
      const respuesta = await fetch(`${API_URL}/productos/admin/todos`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      const datos = await respuesta.json().catch(() => ({}))

      if (!respuesta.ok) {
        throw new Error(
          datos.detail || t('No fue posible cargar los productos.', 'Could not load products.')
        )
      }

      setProductos(Array.isArray(datos) ? datos : [])
    } catch (err) {
      setError(
        err.message ||
        t('Ocurrió un error al cargar los productos.', 'An error occurred while loading products.')
      )
    } finally {
      setCargando(false)
    }
  }, [token, t])

  useEffect(() => {
    cargarProductos()
  }, [cargarProductos])

  const mostrarMensaje = useCallback((texto) => {
    setMensaje(texto)
    window.setTimeout(() => setMensaje(''), 3500)
  }, [])

  const abrirCrear = () => {
    setProductoEditar(null)
    setFormulario(formularioInicial)
    setError('')
    setModalAbierto(true)
  }

  const abrirEditar = (producto) => {
    setProductoEditar(producto)

    setFormulario({
      nombre: producto.nombre || '',
      categoria: producto.categoria || '',
      precio: String(producto.precio ?? ''),
      imagen: producto.imagen || '',
      descripcion: producto.descripcion || '',
      stock: String(producto.stock ?? 0),
    })

    setError('')
    setModalAbierto(true)
  }

  const cerrarModal = () => {
    if (guardando) return

    setModalAbierto(false)
    setProductoEditar(null)
    setFormulario(formularioInicial)
    setError('')
  }

  const cambiarCampo = useCallback((evento) => {
    const { name, value } = evento.target

    setFormulario((actual) => ({
      ...actual,
      [name]: value,
    }))
  }, [])

  const guardarProducto = async (evento) => {
    evento.preventDefault()
    setError('')

    const precio = Number(formulario.precio)
    const stock = Number(formulario.stock)

    if (!formulario.nombre.trim() || !formulario.categoria.trim()) {
      setError(t('El nombre y la categoría son obligatorios.', 'Name and category are required.'))
      return
    }

    if (formulario.nombre.trim().length > LIMITES.nombre) {
      setError(t('El nombre no puede superar los 50 caracteres.', 'The name cannot exceed 50 characters.'))
      return
    }

    if (formulario.categoria.trim().length > LIMITES.categoria) {
      setError(t('La categoría no puede superar los 30 caracteres.', 'The category cannot exceed 30 characters.'))
      return
    }

    if (formulario.descripcion.length > LIMITES.descripcion) {
      setError(t('La descripción no puede superar los 250 caracteres.', 'The description cannot exceed 250 characters.'))
      return
    }

    if (formulario.imagen.length > LIMITES.imagen) {
      setError(t('La URL de la imagen no puede superar los 500 caracteres.', 'The image URL cannot exceed 500 characters.'))
      return
    }

    if (!Number.isFinite(precio) || precio <= 0) {
      setError(t('Ingresa un precio válido mayor que cero.', 'Enter a valid price greater than zero.'))
      return
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setError(t('El stock debe ser un número entero igual o mayor que cero.', 'Stock must be a whole number equal to or greater than zero.'))
      return
    }

    const datos = {
      nombre: formulario.nombre.trim(),
      categoria: formulario.categoria.trim(),
      precio,
      imagen: formulario.imagen.trim() || null,
      descripcion: formulario.descripcion.trim() || null,
      stock,
    }

    setGuardando(true)

    try {
      const url = productoEditar
        ? `${API_URL}/productos/${productoEditar.id}`
        : `${API_URL}/productos/`

      const respuesta = await fetch(url, {
        method: productoEditar ? 'PUT' : 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(datos),
      })

      const resultado = await respuesta.json().catch(() => ({}))

      if (!respuesta.ok) {
        throw new Error(
          resultado.detail || t('No fue posible guardar el producto.', 'Could not save the product.')
        )
      }

      const estabaEditando = Boolean(productoEditar)

      await cargarProductos()
      setModalAbierto(false)
      setProductoEditar(null)
      setFormulario(formularioInicial)

      mostrarMensaje(
        estabaEditando
          ? t('Producto actualizado correctamente.', 'Product updated successfully.')
          : t('Producto registrado correctamente.', 'Product registered successfully.')
      )
    } catch (err) {
      setError(
        err.message || t('Ocurrió un error al guardar el producto.', 'An error occurred while saving the product.')
      )
    } finally {
      setGuardando(false)
    }
  }

  const cambiarEstado = async (producto) => {
    const nuevoEstado = !producto.activo

    const confirmacion = window.confirm(
      nuevoEstado
        ? t(
            `¿Seguro que deseas activar el producto "${producto.nombre}"?`,
            `Are you sure you want to activate "${producto.nombre}"?`
          )
        : t(
            `¿Seguro que deseas desactivar el producto "${producto.nombre}"?`,
            `Are you sure you want to deactivate "${producto.nombre}"?`
          )
    )

    if (!confirmacion) return

    setError('')

    try {
      const respuesta = await fetch(`${API_URL}/productos/${producto.id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ activo: nuevoEstado }),
      })

      const resultado = await respuesta.json().catch(() => ({}))

      if (!respuesta.ok) {
        throw new Error(
          resultado.detail || t('No fue posible cambiar el estado.', 'Could not change the status.')
        )
      }

      await cargarProductos()

      mostrarMensaje(
        nuevoEstado
          ? t('Producto activado correctamente.', 'Product activated successfully.')
          : t('Producto desactivado correctamente.', 'Product deactivated successfully.')
      )
    } catch (err) {
      setError(err.message || t('No fue posible cambiar el estado.', 'Could not change the status.'))
    }
  }

  const confirmarEliminacion = async () => {
    if (!productoEliminar || eliminando) return

    setEliminando(true)
    setError('')

    try {
      const respuesta = await fetch(`${API_URL}/productos/${productoEliminar.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })

      const resultado = await respuesta.json().catch(() => ({}))

      if (!respuesta.ok) {
        throw new Error(
          resultado.detail || t('No fue posible eliminar el producto.', 'Could not delete the product.')
        )
      }

      setProductoEliminar(null)
      await cargarProductos()
      mostrarMensaje(t('Producto eliminado correctamente.', 'Product deleted successfully.'))
    } catch (err) {
      setError(err.message || t('No fue posible eliminar el producto.', 'Could not delete the product.'))
    } finally {
      setEliminando(false)
    }
  }

  const productosFiltrados = useMemo(() => {
    return productos.filter((producto) => {
      const coincideBusqueda = [
        producto.nombre,
        producto.categoria,
      ].some((valor) =>
        String(valor || '').toLowerCase().includes(busqueda.toLowerCase())
      )

      const coincideEstado =
        filtroEstado === 'todos' ||
        (filtroEstado === 'activos' && producto.activo) ||
        (filtroEstado === 'inactivos' && !producto.activo)

      return coincideBusqueda && coincideEstado
    })
  }, [productos, busqueda, filtroEstado])

  const totalActivos = useMemo(
    () => productos.filter((producto) => producto.activo).length,
    [productos]
  )

  const totalInactivos = productos.length - totalActivos

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-[#594536]">
            {t('Gestión de productos', 'Product Management')}
          </h2>
          <p className="mt-1 text-sm text-[#927C6C]">
            {t('Administra el catálogo de Dreamy Beauty.', 'Manage the Dreamy Beauty catalog.')}
          </p>
        </div>

        <button
          onClick={abrirCrear}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#7899A7] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#668594]"
        >
          <Plus size={18} />
          {t('Nuevo producto', 'New product')}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#EDE4D9] bg-white p-5">
          <p className="text-sm text-[#927C6C]">{t('Total de productos', 'Total products')}</p>
          <p className="mt-2 text-2xl font-bold text-[#594536]">{productos.length}</p>
        </div>

        <div className="rounded-2xl border border-[#EDE4D9] bg-white p-5">
          <p className="text-sm text-[#927C6C]">{t('Productos activos', 'Active products')}</p>
          <p className="mt-2 text-2xl font-bold text-[#78966F]">{totalActivos}</p>
        </div>

        <div className="rounded-2xl border border-[#EDE4D9] bg-white p-5">
          <p className="text-sm text-[#927C6C]">{t('Productos inactivos', 'Inactive products')}</p>
          <p className="mt-2 text-2xl font-bold text-[#B27A69]">{totalInactivos}</p>
        </div>
      </div>

      {mensaje && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
          <CheckCircle2 size={18} />
          {mensaje}
        </div>
      )}

      {error && !modalAbierto && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={cargarProductos} className="font-semibold underline">
            {t('Reintentar', 'Retry')}
          </button>
        </div>
      )}

      <div className="rounded-2xl border border-[#EDE4D9] bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A38B79]" />
            <input
              type="text"
              value={busqueda}
              onChange={(evento) => setBusqueda(evento.target.value)}
              placeholder={t('Buscar por nombre o categoría...', 'Search by name or category...')}
              className="w-full rounded-xl border border-[#EDE4D9] py-3 pl-10 pr-4 text-sm text-[#594536] outline-none transition focus:border-[#91AFBC]"
            />
          </div>

          <select
            value={filtroEstado}
            onChange={(evento) => setFiltroEstado(evento.target.value)}
            className="rounded-xl border border-[#EDE4D9] bg-white px-4 py-3 text-sm text-[#594536] outline-none focus:border-[#91AFBC]"
          >
            <option value="todos">{t('Todos los estados', 'All statuses')}</option>
            <option value="activos">{t('Activos', 'Active')}</option>
            <option value="inactivos">{t('Inactivos', 'Inactive')}</option>
          </select>

          <button
            onClick={cargarProductos}
            disabled={cargando}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#D9E4E9] px-4 py-3 text-sm font-semibold text-[#66818D] hover:bg-[#F0F6F8] disabled:opacity-50"
          >
            <RefreshCw size={16} className={cargando ? 'animate-spin' : ''} />
            {t('Actualizar', 'Refresh')}
          </button>
        </div>

        {cargando ? (
          <div className="py-14 text-center text-sm text-[#927C6C]">
            {t('Cargando productos...', 'Loading products...')}
          </div>
        ) : productosFiltrados.length === 0 ? (
          <div className="py-14 text-center">
            <Package className="mx-auto text-[#B7A394]" size={38} />
            <p className="mt-3 font-semibold text-[#594536]">
              {t('No se encontraron productos', 'No products found')}
            </p>
            <p className="mt-1 text-sm text-[#927C6C]">
              {t('Prueba con otra búsqueda o registra un producto nuevo.', 'Try another search or register a new product.')}
            </p>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-[#F0EAE3] text-xs uppercase tracking-wide text-[#A38B79]">
                  <th className="px-3 py-4 font-semibold">{t('Producto', 'Product')}</th>
                  <th className="px-3 py-4 font-semibold">{t('Categoría', 'Category')}</th>
                  <th className="px-3 py-4 font-semibold">{t('Precio', 'Price')}</th>
                  <th className="px-3 py-4 font-semibold">{t('Stock', 'Stock')}</th>
                  <th className="px-3 py-4 font-semibold">{t('Estado', 'Status')}</th>
                  <th className="px-3 py-4 text-right font-semibold">{t('Acciones', 'Actions')}</th>
                </tr>
              </thead>

              <tbody>
                {productosFiltrados.map((producto) => (
                  <tr key={producto.id} className="border-b border-[#F5F0EA] last:border-0">
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-3">
                        {producto.imagen ? (
                          <img src={producto.imagen} alt={producto.nombre} className="h-12 w-12 rounded-xl object-cover" />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F3EEE8] text-[#A38B79]">
                            <ImageIcon size={20} />
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-[#594536]">{producto.nombre}</p>
                          <p className="text-xs text-[#A38B79]">{t('Código', 'Code')} #{producto.id}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-4 text-sm text-[#806F61]">
                      {producto.categoria === 'Maquillaje'
                        ? t('Maquillaje', 'Makeup')
                        : producto.categoria}
                    </td>

                    <td className="px-3 py-4 text-sm font-semibold text-[#594536]">
                      {formatoPrecio(producto.precio)}
                    </td>

                    <td className="px-3 py-4 text-sm text-[#806F61]">{producto.stock}</td>

                    <td className="px-3 py-4">
                      <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                        producto.activo ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                      }`}>
                        {producto.activo ? t('Activo', 'Active') : t('Inactivo', 'Inactive')}
                      </span>
                    </td>

                    <td className="px-3 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => abrirEditar(producto)}
                          title={t('Editar producto', 'Edit product')}
                          className="rounded-lg bg-[#EAF2F5] p-2 text-[#66818D] hover:bg-[#DCEAF0]"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => cambiarEstado(producto)}
                          title={producto.activo ? t('Desactivar', 'Deactivate') : t('Activar', 'Activate')}
                          className="rounded-lg bg-[#F3EEE8] p-2 text-[#806B5A] hover:bg-[#EAE0D5]"
                        >
                          <Power size={16} />
                        </button>

                        <button
                          onClick={() => setProductoEliminar(producto)}
                          title={t('Eliminar producto', 'Delete product')}
                          className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                        >
                          <Trash2 size={16} />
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

      {modalAbierto && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-[#302820]/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#F0EAE3] px-6 py-5">
              <div>
                <h3 className="text-lg font-bold text-[#594536]">
                  {productoEditar ? t('Editar producto', 'Edit product') : t('Registrar producto', 'Register product')}
                </h3>
                <p className="mt-1 text-xs text-[#927C6C]">
                  {t('Completa la información del producto.', 'Complete the product information.')}
                </p>
              </div>

              <button
                onClick={cerrarModal}
                disabled={guardando}
                className="rounded-lg p-2 text-[#927C6C] hover:bg-[#F8F6F2]"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={guardarProducto} className="space-y-4 p-6">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#806F61]">
                    {t('Nombre del producto', 'Product name')} *
                  </label>
                  <input
                    name="nombre"
                    value={formulario.nombre}
                    onChange={cambiarCampo}
                    required
                    maxLength={LIMITES.nombre}
                    placeholder={t('Ej. Serum hidratante', 'E.g. Hydrating serum')}
                    className="w-full rounded-xl border border-[#EDE4D9] px-4 py-3 text-sm outline-none focus:border-[#91AFBC]"
                  />
                  <ContadorCaracteres valor={formulario.nombre} limite={LIMITES.nombre} en={en} />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#806F61]">
                    {t('Categoría', 'Category')} *
                  </label>
                  <select
                    name="categoria"
                    value={formulario.categoria}
                    onChange={cambiarCampo}
                    required
                    className="w-full rounded-xl border border-[#EDE4D9] bg-white px-4 py-3 text-sm outline-none focus:border-[#91AFBC]"
                  >
                    <option value="">{t('Selecciona una categoría', 'Select a category')}</option>
                    <option value="Maquillaje">{t('Maquillaje', 'Makeup')}</option>
                    <option value="Skincare">Skincare</option>
                  </select>
                  <ContadorCaracteres valor={formulario.categoria} limite={LIMITES.categoria} en={en} />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#806F61]">
                    {t('Precio (COP)', 'Price (COP)')} *
                  </label>
                  <input
                    name="precio"
                    type="number"
                    min="1"
                    step="1"
                    value={formulario.precio}
                    onChange={cambiarCampo}
                    required
                    placeholder="35000"
                    className="w-full rounded-xl border border-[#EDE4D9] px-4 py-3 text-sm outline-none focus:border-[#91AFBC]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#806F61]">
                    {t('Existencias', 'Inventory')} *
                  </label>
                  <input
                    name="stock"
                    type="number"
                    min="0"
                    step="1"
                    value={formulario.stock}
                    onChange={cambiarCampo}
                    required
                    className="w-full rounded-xl border border-[#EDE4D9] px-4 py-3 text-sm outline-none focus:border-[#91AFBC]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#806F61]">
                  {t('URL de la imagen', 'Image URL')}
                </label>
                <input
                  name="imagen"
                  type="url"
                  value={formulario.imagen}
                  onChange={cambiarCampo}
                  maxLength={LIMITES.imagen}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-[#EDE4D9] px-4 py-3 text-sm outline-none focus:border-[#91AFBC]"
                />
                <ContadorCaracteres valor={formulario.imagen} limite={LIMITES.imagen} en={en} />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#806F61]">
                  {t('Descripción', 'Description')}
                </label>
                <textarea
                  name="descripcion"
                  value={formulario.descripcion}
                  onChange={cambiarCampo}
                  rows={3}
                  maxLength={LIMITES.descripcion}
                  placeholder={t('Describe las características del producto...', 'Describe the product features...')}
                  className="w-full resize-y rounded-xl border border-[#EDE4D9] px-4 py-3 text-sm outline-none focus:border-[#91AFBC]"
                />
                <ContadorCaracteres valor={formulario.descripcion} limite={LIMITES.descripcion} en={en} />
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#F0EAE3] pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={cerrarModal}
                  disabled={guardando}
                  className="rounded-xl border border-[#EDE4D9] px-5 py-3 text-sm font-semibold text-[#806F61] hover:bg-[#F8F6F2]"
                >
                  {t('Cancelar', 'Cancel')}
                </button>

                <button
                  type="submit"
                  disabled={guardando}
                  className="rounded-xl bg-[#7899A7] px-5 py-3 text-sm font-semibold text-white hover:bg-[#668594] disabled:opacity-50"
                >
                  {guardando
                    ? t('Guardando...', 'Saving...')
                    : productoEditar
                      ? t('Guardar cambios', 'Save changes')
                      : t('Registrar producto', 'Register product')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {productoEliminar && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#302820]/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex justify-end px-5 pt-5">
              <button
                onClick={() => !eliminando && setProductoEliminar(null)}
                disabled={eliminando}
                className="rounded-full p-2 text-[#9B8D82] transition hover:bg-[#F5F0EA] hover:text-[#594536] disabled:opacity-40"
                aria-label={t('Cerrar ventana', 'Close window')}
              >
                <X size={20} />
              </button>
            </div>

            <div className="px-7 pb-7 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FCEDEA] text-[#B96F62]">
                <AlertTriangle size={31} strokeWidth={1.8} />
              </div>

              <h3 className="mt-5 text-xl font-bold text-[#594536]">
                {t('¿Eliminar producto?', 'Delete product?')}
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#927C6C]">
                {t(
                  'Estás a punto de eliminar este producto del catálogo. Esta acción no se puede deshacer.',
                  'You are about to delete this product from the catalog. This action cannot be undone.'
                )}
              </p>

              <div className="mt-5 flex items-center gap-3 rounded-2xl border border-[#F0E6DC] bg-[#FAF8F5] p-3 text-left">
                {productoEliminar.imagen ? (
                  <img
                    src={productoEliminar.imagen}
                    alt={productoEliminar.nombre}
                    className="h-14 w-14 rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#F0EAE3] text-[#A38B79]">
                    <Package size={24} />
                  </div>
                )}

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#594536]">{productoEliminar.nombre}</p>
                  <p className="mt-1 text-xs text-[#927C6C]">{productoEliminar.categoria}</p>
                  <p className="mt-1 text-xs font-semibold text-[#7899A7]">
                    {formatoPrecio(productoEliminar.precio)}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs text-[#B09F91]">
                {t('¿Estás seguro de que deseas continuar?', 'Are you sure you want to continue?')}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setProductoEliminar(null)}
                  disabled={eliminando}
                  className="rounded-xl border border-[#EDE4D9] px-4 py-3 text-sm font-semibold text-[#806F61] transition hover:bg-[#F8F6F2] disabled:opacity-50"
                >
                  {t('Cancelar', 'Cancel')}
                </button>

                <button
                  type="button"
                  onClick={confirmarEliminacion}
                  disabled={eliminando}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#B96F62] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#A75D51] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {eliminando ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      {t('Eliminando...', 'Deleting...')}
                    </>
                  ) : (
                    <>
                      <Trash2 size={16} />
                      {t('Sí, eliminar', 'Yes, delete')}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
