
import { Link } from 'react-router-dom'
import { ArrowRight, ShoppingBag } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'

const products = [
  {
    id: 1,
    name: 'Glow Facial Serum',
    category: 'SKINCARE',
    price: '$65.000',
    image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&auto=format&fit=crop',
    tag: 'MÁS VENDIDO',
    tagEn: 'BEST SELLER'
  },
  {
    id: 2,
    name: 'Hydra Moisturizer',
    category: 'SKINCARE',
    price: '$48.000',
    image: 'https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?w=700&auto=format&fit=crop',
    tag: 'FAVORITO',
    tagEn: 'FAVORITE'
  },
  {
    id: 3,
    name: 'Soft Matte Lipstick',
    category: 'MAKEUP',
    price: '$32.000',
    image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=700&auto=format&fit=crop',
    tag: 'NUEVO',
    tagEn: 'NEW'
  },
  {
    id: 4,
    name: 'Daily Sun Protection',
    category: 'SKINCARE',
    price: '$55.000',
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=700&auto=format&fit=crop',
    tag: 'ESENCIAL',
    tagEn: 'ESSENTIAL'
  }
]

export default function FeaturedProducts() {
  const { language } = useLanguage()
  const isEnglish = language === 'en'

  return (
    <section className="py-24 px-6 bg-[#F8F4ED]">
      <div className="max-w-7xl mx-auto">

        {/* ENCABEZADO */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-12">

          <div>
            <p className="text-[#83AEC3] tracking-[0.3em] text-xs font-semibold mb-3">
              {isEnglish ? 'YOUR NEW FAVORITES' : 'TUS NUEVOS FAVORITOS'}
            </p>

            <h2 className="text-3xl md:text-4xl text-[#624D3F] font-semibold">
              {isEnglish ? 'Our favorites.' : 'Nuestros favoritos.'}
            </h2>

            <p className="text-[#927F70] mt-3">
              {isEnglish
                ? 'Little essentials for big moments.'
                : 'Pequeños esenciales para grandes momentos.'}
            </p>
          </div>

          <Link
            to="/catalogo"
            className="inline-flex items-center gap-2 text-[#789FB3] font-semibold text-sm hover:gap-4 transition-all"
          >
            {isEnglish ? 'View full catalog' : 'Ver catálogo completo'}
            <ArrowRight size={18} />
          </Link>

        </div>

        {/* PRODUCTOS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">

          {products.map((product) => (
            <article
              key={product.id}
              className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition duration-300"
            >

              {/* IMAGEN */}
              <div className="relative h-64 overflow-hidden bg-[#F1ECE5]">

                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />

                <span className="absolute top-4 left-4 bg-white/90 text-[#806C5C] text-[10px] tracking-widest px-3 py-2 rounded-full">
                  {isEnglish ? product.tagEn : product.tag}
                </span>

              </div>

              {/* INFORMACIÓN */}
              <div className="p-5">

                <p className="text-[10px] tracking-[0.25em] text-[#8CBBD0] font-semibold">
                  {product.category}
                </p>

                <h3 className="text-lg text-[#624D3F] font-semibold mt-2">
                  {product.name}
                </h3>

                <div className="flex items-center justify-between mt-5">

                  <span className="text-[#806B5B] font-semibold">
                    {product.price}
                  </span>

                  <Link
                    to="/catalogo"
                    aria-label={
                      isEnglish
                        ? `View ${product.name}`
                        : `Ver ${product.name}`
                    }
                    className="w-10 h-10 rounded-full bg-[#EAF4F8] flex items-center justify-center text-[#6B8FA3] hover:bg-[#A9D0E3] transition"
                  >
                    <ShoppingBag size={18} />
                  </Link>

                </div>

              </div>

            </article>
          ))}

        </div>

      </div>
    </section>
  )
}
