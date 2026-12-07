
import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'

import ImageCarousel from '../components/common/ImageCarousel'
import FeaturedProducts from '../components/common/FeaturedProducts'
import CategoryShowcase from '../components/common/CategoryShowcase'
import { useLanguage } from '../context/LanguageContext'

export default function Home() {
  const { language } = useLanguage()

  const isEnglish = language === 'en'

  return (
    <div className="bg-[#FFFCF7]">

      {/* HERO */}
      <section className="min-h-[600px] flex items-center relative overflow-hidden bg-gradient-to-br from-[#EAF5F9] via-[#F7F1E7] to-[#F5EDE2]">

        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-20 grid md:grid-cols-2 gap-12 items-center w-full">

          <div className="relative z-10">
            <p className="text-[#83AEC3] tracking-[0.3em] text-xs font-semibold mb-6">
              YOUR BEAUTY, YOUR DREAM
            </p>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-semibold text-[#624D3F] leading-tight">
              {isEnglish ? 'Beauty begins' : 'La belleza comienza'}
              <span className="block text-[#8EBBD1] italic">
                {isEnglish ? 'with you.' : 'contigo.'}
              </span>
            </h1>

            <p className="mt-7 text-[#8B796B] text-base md:text-lg max-w-md leading-relaxed">
              {isEnglish
                ? 'Find your favorite makeup and skincare products. Take care of your skin, highlight your beauty, and enjoy every little moment with yourself.'
                : 'Encuentra tus productos favoritos de maquillaje y skincare. Cuida tu piel, resalta tu belleza y disfruta cada pequeño momento contigo.'}
            </p>

            <div className="flex flex-wrap gap-4 mt-9">
              <Link
                to="/catalogo"
                className="bg-[#A9D0E3] text-[#594A40] px-7 py-4 rounded-full text-sm font-semibold hover:bg-[#91BDD3] transition flex items-center gap-3"
              >
                {isEnglish ? 'Explore products' : 'Explorar productos'}
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/nosotros"
                className="border border-[#BBA794] text-[#725D4F] px-7 py-4 rounded-full text-sm hover:bg-white/50 transition"
              >
                {isEnglish ? 'Meet us' : 'Conócenos'}
              </Link>
            </div>
          </div>

          <div className="relative flex items-center justify-center min-h-[350px]">

            <div className="absolute w-[300px] h-[300px] md:w-[410px] md:h-[410px] rounded-full bg-[#D4EAF2]" />

            <div className="relative z-10 w-64 h-80 md:w-80 md:h-[420px] rounded-t-full rounded-b-[45%] bg-gradient-to-br from-[#E8D5C0] via-[#F5E9DA] to-[#B9D9E8] shadow-2xl flex flex-col items-center justify-center rotate-3">

              <Sparkles size={38} className="text-[#A58A70] mb-5" />

              <span className="text-[#6B5343] text-2xl tracking-[0.2em] font-semibold">
                DREAMY
              </span>

              <span className="text-[#8CBBD0] text-xs tracking-[0.5em] mt-2">
                BEAUTY
              </span>

              <span className="text-[#927D6B] text-xs mt-12 italic">
                {isEnglish
                  ? 'Feel beautiful, always.'
                  : 'Siéntete hermosa, siempre.'}
              </span>
            </div>

            <div className="absolute top-10 right-5 md:right-10 w-16 h-16 rounded-full bg-[#F3DFCE] blur-sm" />
            <div className="absolute bottom-8 left-5 w-12 h-12 rounded-full bg-[#B7D9E8] blur-sm" />

          </div>
        </div>
      </section>

      {/* CARRUSEL DE IMÁGENES */}
      <ImageCarousel />

      {/* PRODUCTOS DESTACADOS */}
      <FeaturedProducts />

      {/* CATEGORÍAS */}
      <CategoryShowcase />

      {/* MENSAJE DE MARCA */}
      <section className="bg-[#F3EBDF] py-14 px-6 text-center">
        <p className="text-[#83AEC3] tracking-[0.3em] text-xs mb-5">
          DREAMY BEAUTY
        </p>

        <h2 className="text-3xl md:text-4xl text-[#624D3F] font-medium italic">
          {isEnglish
            ? '"Your beauty, your rules."'
            : '"Tu belleza, tus reglas."'}
        </h2>

        <p className="text-[#927F70] mt-5">
          {isEnglish
            ? 'Feel free to be yourself.'
            : 'Siéntete libre de ser tú misma.'}
        </p>
      </section>

    </div>
  )
}
