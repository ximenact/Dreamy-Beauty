
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  SlidersHorizontal,
  ArrowRight,
  ShoppingBag,
  RefreshCw,
} from 'lucide-react'

import { useCart } from '../context/useCart'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const formatPrice = (price) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(price)

function convertirProducto(producto) {
  return {
    id: producto.id,
    name: producto.nombre,
    category: producto.categoria,
    price: Number(producto.precio),
    image: producto.imagen,
    description: producto.descripcion || '',
    stock: producto.stock,
    tag: producto.categoria,
  }
}

export default function Catalog() {
  const { addToCart } = useCart()
  const { user } = useAuth()
  const { language } = useLanguage()

  const en = language === 'en'
  const t = (es, english) => (en ? english : es)

  const [products, setProducts] = useState([])
  const [category, setCategory] = useState('Todos')
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('default')
  const [maxPrice, setMaxPrice] = useState('200000')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const esAdministrador = user?.role === 'administrador'

  useEffect(() => {
    const cargarProductos = async () => {
      setLoading(true)
      setError('')

      try {
        const respuesta = await fetch(`${API_URL}/productos/`)

        if (!respuesta.ok) {
          throw new Error(
            t('No fue posible cargar los productos.', 'Could not load products.')
          )
        }

        const datos = await respuesta.json()
        setProducts(datos.map(convertirProducto))
      } catch (error) {
        setError(
          error.message ||
            t('Ocurrió un error al cargar el catálogo.', 'An error occurred while loading the catalog.')
        )
      } finally {
        setLoading(false)
      }
    }

    cargarProductos()
  }, [])

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const matchesCategory =
        category === 'Todos' || product.category === category

      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesPrice = product.price <= Number(maxPrice)

      return matchesCategory && matchesSearch && matchesPrice
    })

    if (sort === 'low') {
      result.sort((a, b) => a.price - b.price)
    } else if (sort === 'high') {
      result.sort((a, b) => b.price - a.price)
    } else if (sort === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name))
    }

    return result
  }, [products, category, search, sort, maxPrice])

  const clearFilters = () => {
    setCategory('Todos')
    setSearch('')
    setSort('default')
    setMaxPrice('200000')
  }

  const recargarProductos = async () => {
    setLoading(true)
    setError('')

    try {
      const respuesta = await fetch(`${API_URL}/productos/`)

      if (!respuesta.ok) {
        throw new Error(
          t('No fue posible cargar los productos.', 'Could not load products.')
        )
      }

      const datos = await respuesta.json()
      setProducts(datos.map(convertirProducto))
    } catch (error) {
      setError(
        error.message ||
          t('Ocurrió un error al cargar el catálogo.', 'An error occurred while loading the catalog.')
      )
    } finally {
      setLoading(false)
    }
  }

  const traducirCategoria = (categoriaProducto) => {
    if (categoriaProducto === 'Maquillaje') {
      return t('Maquillaje', 'Makeup')
    }

    if (categoriaProducto === 'Skincare') {
      return 'Skincare'
    }

    return categoriaProducto
  }

  return (
    <div className="min-h-screen bg-[#FFFCF7]">
      {/* ENCABEZADO */}
      <section className="bg-gradient-to-br from-[#EAF5F9] to-[#F3EBDF] px-6 py-20 text-center">
        <p className="mb-5 text-xs font-semibold tracking-[0.3em] text-[#83AEC3]">
          {t('DESCUBRE TUS FAVORITOS', 'DISCOVER YOUR FAVORITES')}
        </p>

        <h1 className="text-4xl font-semibold text-[#624D3F] md:text-5xl">
          {t('Nuestro catálogo', 'Our catalog')}
        </h1>

        <p className="mx-auto mt-5 max-w-xl leading-relaxed text-[#927F70]">
          {t(
            'Encuentra tus productos favoritos y descubre nuevas formas de expresar tu belleza.',
            'Find your favorite products and discover new ways to express your beauty.'
          )}
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        {/* CATEGORÍAS */}
        <div className="mb-10 flex flex-wrap justify-center gap-3">
          {[
            { value: 'Todos', label: t('Todos', 'All') },
            { value: 'Maquillaje', label: t('Maquillaje', 'Makeup') },
            { value: 'Skincare', label: 'Skincare' },
          ].map((item) => (
            <button
              key={item.value}
              onClick={() => setCategory(item.value)}
              className={`rounded-full px-7 py-3 text-sm font-medium transition ${
                category === item.value
                  ? 'bg-[#A9D0E3] text-[#594A40]'
                  : 'border border-[#E5D9CD] bg-white text-[#927F70] hover:bg-[#EAF4F8]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* BUSCADOR Y FILTROS */}
        <div className="mb-10 grid gap-4 md:grid-cols-3">
          <div className="relative">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A99A8D]"
            />

            <input
              type="text"
              placeholder={t('Buscar productos...', 'Search products...')}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-full border border-[#E5D9CD] bg-white py-3 pl-12 pr-5 text-sm outline-none focus:border-[#A9D0E3]"
            />
          </div>

          <div className="relative">
            <SlidersHorizontal
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A99A8D]"
            />

            <select
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              className="w-full rounded-full border border-[#E5D9CD] bg-white py-3 pl-11 pr-5 text-sm text-[#927F70] outline-none"
            >
              <option value="200000">
                {t('Todos los precios', 'All prices')}
              </option>
              <option value="40000">
                {t('Hasta $40.000', 'Up to $40,000')}
              </option>
              <option value="60000">
                {t('Hasta $60.000', 'Up to $60,000')}
              </option>
              <option value="80000">
                {t('Hasta $80.000', 'Up to $80,000')}
              </option>
            </select>
          </div>

          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="w-full rounded-full border border-[#E5D9CD] bg-white px-5 py-3 text-sm text-[#927F70] outline-none"
          >
            <option value="default">
              {t('Ordenar por', 'Sort by')}
            </option>
            <option value="low">
              {t('Menor precio', 'Lowest price')}
            </option>
            <option value="high">
              {t('Mayor precio', 'Highest price')}
            </option>
            <option value="name">
              {t('Nombre A-Z', 'Name A-Z')}
            </option>
          </select>
        </div>

        {/* RESULTADOS */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-[#927F70]">
            {filteredProducts.length}{' '}
            {t('productos encontrados', 'products found')}
          </p>

          <div className="flex items-center gap-4">
            <button
              onClick={recargarProductos}
              className="inline-flex items-center gap-2 text-sm text-[#83AEC3] hover:underline"
            >
              <RefreshCw size={15} />
              {t('Actualizar', 'Refresh')}
            </button>

            <button
              onClick={clearFilters}
              className="text-sm text-[#83AEC3] hover:underline"
            >
              {t('Limpiar filtros', 'Clear filters')}
            </button>
          </div>
        </div>

        {/* CARGA */}
        {loading ? (
          <div className="py-20 text-center text-[#927F70]">
            <RefreshCw className="mx-auto mb-4 animate-spin" size={28} />
            {t('Cargando productos...', 'Loading products...')}
          </div>
        ) : error ? (
          <div className="py-20 text-center">
            <p className="text-lg font-semibold text-red-500">{error}</p>

            <button
              onClick={recargarProductos}
              className="mt-5 rounded-full bg-[#A9D0E3] px-7 py-3 font-semibold text-[#594A40]"
            >
              {t('Intentar nuevamente', 'Try again')}
            </button>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="group overflow-hidden rounded-3xl bg-white shadow-sm transition hover:shadow-lg"
              >
                <div className="relative overflow-hidden bg-[#EAF4F8]">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-64 w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-64 items-center justify-center text-[#83AEC3]">
                      {t('Sin imagen disponible', 'No image available')}
                    </div>
                  )}

                  <span className="absolute left-4 top-4 rounded-full bg-[#FFFCF7]/90 px-4 py-2 text-xs text-[#8B796B]">
                    {traducirCategoria(product.tag)}
                  </span>

                  {product.stock <= 0 && (
                    <span className="absolute bottom-4 left-4 rounded-full bg-white/95 px-4 py-2 text-xs font-semibold text-red-500">
                      {t('Agotado', 'Sold out')}
                    </span>
                  )}
                </div>

                <div className="p-5">
                  <p className="text-xs uppercase tracking-wider text-[#83AEC3]">
                    {traducirCategoria(product.category)}
                  </p>

                  <h2 className="mt-2 text-lg font-semibold text-[#624D3F]">
                    {product.name}
                  </h2>

                  <p className="mt-3 font-semibold text-[#8BAFC0]">
                    {formatPrice(product.price)}
                  </p>

                  {!esAdministrador && (
                    <button
                      onClick={() => addToCart(product)}
                      disabled={product.stock <= 0}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#F3EBDF] py-3 text-sm font-semibold text-[#624D3F] transition hover:bg-[#E8DCCB] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <ShoppingBag size={17} />
                      {product.stock <= 0
                        ? t('Sin existencias', 'Out of stock')
                        : t('Agregar al carrito', 'Add to cart')}
                    </button>
                  )}

                  <Link
                    to={`/producto/${product.id}`}
                    className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#A9D0E3] py-3 text-sm font-semibold text-[#594A40] transition hover:bg-[#91BDD3]"
                  >
                    {t('Ver más', 'View more')}
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <h2 className="text-2xl font-semibold text-[#624D3F]">
              {t('No encontramos productos', 'No products found')}
            </h2>

            <p className="mt-3 text-[#927F70]">
              {t(
                'Intenta cambiar tu búsqueda o los filtros.',
                'Try changing your search or filters.'
              )}
            </p>

            <button
              onClick={clearFilters}
              className="mt-6 rounded-full bg-[#A9D0E3] px-7 py-3 font-semibold text-[#594A40]"
            >
              {t('Ver todos los productos', 'View all products')}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}