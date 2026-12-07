
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'

const categories = [
  {
    id: 1,
    name: 'Makeup',
    subtitle: 'EXPRESA TU ESTILO',
    subtitleEn: 'EXPRESS YOUR STYLE',
    description: 'Colores, texturas y pequeños detalles para crear looks que hablen de ti.',
    descriptionEn: 'Colors, textures and little details to create looks that express who you are.',
    image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1200&auto=format&fit=crop',
    link: '/catalogo?categoria=maquillaje'
  },
  {
    id: 2,
    name: 'Skincare',
    subtitle: 'AMA TU PIEL',
    subtitleEn: 'LOVE YOUR SKIN',
    description: 'Encuentra tus esenciales para cuidar, hidratar y consentir tu piel.',
    descriptionEn: 'Find your essentials to care for, hydrate and pamper your skin.',
    image: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=1200&auto=format&fit=crop',
    link: '/catalogo?categoria=skincare'
  }
]

export default function CategoryShowcase() {
  const { language } = useLanguage()
  const isEnglish = language === 'en'

  return (
    <section className="py-24 px-6 bg-[#FFFCF7]">
      <div className="max-w-7xl mx-auto">

        {/* ENCABEZADO */}
        <div className="text-center mb-12">
          <p className="text-[#83AEC3] tracking-[0.3em] text-xs font-semibold mb-3">
            {isEnglish ? 'EXPLORE YOUR FAVORITES' : 'EXPLORA TUS FAVORITOS'}
          </p>

          <h2 className="text-3xl md:text-4xl text-[#624D3F] font-semibold">
            {isEnglish ? 'Find your essence.' : 'Encuentra tu esencia.'}
          </h2>

          <p className="text-[#927F70] mt-3">
            {isEnglish
              ? 'Everything you need to feel amazing.'
              : 'Todo lo que necesitas para sentirte increíble.'}
          </p>
        </div>

        {/* CATEGORÍAS */}
        <div className="grid md:grid-cols-2 gap-7">

          {categories.map((category) => (
            <article
              key={category.id}
              className="relative h-[420px] md:h-[520px] rounded-3xl overflow-hidden group"
            >

              <img
                src={category.image}
                alt={category.name}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 p-8 md:p-10">

                <p className="text-white/75 tracking-[0.3em] text-xs mb-3">
                  {isEnglish ? category.subtitleEn : category.subtitle}
                </p>

                <h3 className="text-white text-4xl md:text-5xl font-semibold">
                  {category.name}
                </h3>

                <p className="text-white/90 text-sm md:text-base mt-4 max-w-sm leading-relaxed">
                  {isEnglish
                    ? category.descriptionEn
                    : category.description}
                </p>

                <Link
                  to={category.link}
                  className="inline-flex items-center gap-3 mt-7 bg-white text-[#624D3F] px-6 py-3 rounded-full text-sm font-semibold hover:bg-[#A9D0E3] transition"
                >
                  {isEnglish ? 'Explore category' : 'Explorar categoría'}
                  <ArrowUpRight size={18} />
                </Link>

              </div>

            </article>
          ))}

        </div>

      </div>
    </section>
  )
}
