
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ShoppingBag,
  Heart,
  RefreshCw,
} from 'lucide-react'

import { useCart } from '../context/useCart'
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
    stock: Number(producto.stock ?? 0),
    tag: producto.categoria,
  }
}

export default function ProductDetail() {
  const { id } = useParams()
  const { addToCart } = useCart()
  const { language } = useLanguage()

  const en = language === 'en'
  const t = (es, english) => (en ? english : es)

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true

    const cargarProducto = async () => {
      setLoading(true)
      setError('')
      setProduct(null)

      try {
        const respuesta = await fetch(`${API_URL}/productos/${id}`)

        if (!respuesta.ok) {
          if (respuesta.status === 404) {
            throw new Error(
              t('Este producto no existe o ya no está disponible.', 'This product does not exist or is no longer available.')
            )
          }

          throw new Error(
            t('No fue posible cargar el producto.', 'Could not load the product.')
          )
        }

        const datos = await respuesta.json()

        if (activo) {
          setProduct(convertirProducto(datos))
        }
      } catch (error) {
        if (activo) {
          setError(
            error.message ||
              t('Ocurrió un error al cargar el producto.', 'An error occurred while loading the product.')
          )
        }
      } finally {
        if (activo) {
          setLoading(false)
        }
      }
    }

    if (id) {
      cargarProducto()
    } else {
      setError(t('Identificador de producto inválido.', 'Invalid product identifier.'))
      setLoading(false)
    }

    return () => {
      activo = false
    }
  }, [id, language])

  const traducirCategoria = (categoria) => {
    if (categoria === 'Maquillaje') {
      return t('Maquillaje', 'Makeup')
    }

    if (categoria === 'Skincare') {
      return 'Skincare'
    }

    return categoria || ''
  }

  if (loading) {
    return (
      <section className="min-h-[60vh] flex flex-col items-center justify-center bg-[#FFFCF7] px-6 text-center text-[#927F70]">
        <RefreshCw className="mb-4 animate-spin text-[#83AEC3]" size={32} />
        <p>{t('Cargando producto...', 'Loading product...')}</p>
      </section>
    )
  }

  if (error || !product) {
    return (
      <section className="min-h-[60vh] flex flex-col items-center justify-center bg-[#FFFCF7] px-6 text-center">
        <h1 className="text-3xl font-semibold text-[#624D3F]">
          {t('Producto no encontrado', 'Product not found')}
        </h1>

        <p className="mt-4 max-w-md text-[#927F70]">
          {error || t('No encontramos este producto.', 'We could not find this product.')}
        </p>

        <Link
          to="/catalogo"
          className="mt-6 rounded-full bg-[#A9D0E3] px-7 py-3 font-semibold text-[#594A40] transition hover:bg-[#91BDD3]"
        >
          {t('Volver al catálogo', 'Back to catalog')}
        </Link>
      </section>
    )
  }

  return (
    <section className="min-h-screen bg-[#FFFCF7] px-6 py-16">
      <div className="mx-auto max-w-6xl">

        <Link
          to="/catalogo"
          className="mb-10 inline-flex items-center gap-2 text-[#927F70] transition hover:text-[#83AEC3]"
        >
          <ArrowLeft size={18} />
          {t('Volver al catálogo', 'Back to catalog')}
        </Link>

        <div className="grid items-center gap-12 md:grid-cols-2">

          <div className="overflow-hidden rounded-3xl bg-[#EAF4F8]">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="h-[450px] w-full object-cover"
              />
            ) : (
              <div className="flex h-[450px] items-center justify-center text-[#83AEC3]">
                {t('Sin imagen disponible', 'No image available')}
              </div>
            )}
          </div>

          <div>
            <p className="mb-4 text-xs tracking-[0.25em] text-[#83AEC3]">
              {traducirCategoria(product.category).toUpperCase()}
            </p>

            <h1 className="text-4xl font-semibold text-[#624D3F] md:text-5xl">
              {product.name}
            </h1>

            <p className="mt-6 text-2xl font-semibold text-[#8BAFC0]">
              {formatPrice(product.price)}
            </p>

            <p className="mt-7 leading-relaxed text-[#927F70]">
              {product.description || t(
                'No hay una descripción disponible para este producto.',
                'There is no description available for this product.'
              )}
            </p>

            <p className={`mt-5 text-sm font-medium ${
              product.stock > 0 ? 'text-green-700' : 'text-red-500'
            }`}>
              {product.stock > 0
                ? `${product.stock} ${t('unidades disponibles', 'units available')}`
                : t('Producto agotado', 'Product sold out')}
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <button
                onClick={() => addToCart(product)}
                disabled={product.stock <= 0}
                className="flex-1 rounded-full bg-[#A9D0E3] px-6 py-4 font-semibold text-[#594A40] transition hover:bg-[#91BDD3] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="flex items-center justify-center gap-3">
                  <ShoppingBag size={19} />
                  {product.stock <= 0
                    ? t('Sin existencias', 'Out of stock')
                    : t('Agregar al carrito', 'Add to cart')}
                </span>
              </button>

              <button
                type="button"
                aria-label={t('Agregar a favoritos', 'Add to favorites')}
                className="rounded-full border border-[#D8C8B8] p-4 text-[#8B796B] transition hover:bg-[#F3EBDF]"
              >
                <Heart size={21} />
              </button>
            </div>

            <p className="mt-7 text-xs text-[#A99A8D]">
              DREAMY BEAUTY · {t('Tu belleza, tus reglas.', 'Your beauty, your rules.')}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
