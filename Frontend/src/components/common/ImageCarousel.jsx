
import { useEffect, useState } from 'react'
import { useLanguage } from '../../context/LanguageContext'

const images = [
  {
    url: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=1400&auto=format&fit=crop',
    title: 'Cuida tu piel',
    subtitle: 'El secreto está en consentirte.',
    titleEn: 'Take care of your skin',
    subtitleEn: 'The secret is treating yourself.'
  },
  {
    url: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1400&auto=format&fit=crop',
    title: 'Belleza esencial',
    subtitle: 'Todo lo que necesitas para brillar.',
    titleEn: 'Beauty essentials',
    subtitleEn: 'Everything you need to shine.'
  },
  {
    url: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=1400&auto=format&fit=crop',
    title: 'Tu rutina ideal',
    subtitle: 'Pequeños momentos, grandes resultados.',
    titleEn: 'Your perfect routine',
    subtitleEn: 'Small moments, great results.'
  },
  {
    url: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=1400&auto=format&fit=crop',
    title: 'Brillo natural',
    subtitle: 'Resalta tu belleza natural.',
    titleEn: 'Glow naturally',
    subtitleEn: 'Highlight your natural beauty.'
  },
  {
    url: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=1400&auto=format&fit=crop',
    title: 'Momento skincare',
    subtitle: 'Dedica tiempo a lo que importa.',
    titleEn: 'Skincare moment',
    subtitleEn: 'Make time for what matters.'
  },
  {
    url: 'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=1400&auto=format&fit=crop',
    title: 'Colección de belleza',
    subtitle: 'Descubre tus nuevos favoritos.',
    titleEn: 'Beauty collection',
    subtitleEn: 'Discover your new favorites.'
  },
  {
    url: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=1400&auto=format&fit=crop',
    title: 'Sientete hermosa',
    subtitle: 'La belleza comienza contigo.',
    titleEn: 'Feel beautiful',
    subtitleEn: 'Beauty begins with you.'
  },
  {
    url: 'https://images.unsplash.com/photo-1612817288484-6f916006741a?w=1400&auto=format&fit=crop',
    title: 'Cuidados personales',
    subtitle: 'Tu piel merece lo mejor.',
    titleEn: 'Self care',
    subtitleEn: 'Your skin deserves the best.'
  },
  {
    url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=1400&auto=format&fit=crop',
    title: 'Tu momento de belleza',
    subtitle: 'Haz de cada día algo especial.',
    titleEn: 'Your beauty moment',
    subtitleEn: 'Make every day special.'
  },
  {
    url: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=1400&auto=format&fit=crop',
    title: 'Dreamy beauty',
    subtitle: 'Encuentra tu propia esencia.',
    titleEn: 'Dreamy beauty',
    subtitleEn: 'Find your own essence.'
  }
]

export default function ImageCarousel() {
  const [current, setCurrent] = useState(0)
  const { language } = useLanguage()

  const isEnglish = language === 'en'

  const next = () => {
    setCurrent((prev) => (prev + 1) % images.length)
  }

  const previous = () => {
    setCurrent((prev) => (prev - 1 + images.length) % images.length)
  }

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length)
    }, 4000)

    return () => clearInterval(interval)
  }, [])

  return (
    <section className="py-20 px-6 bg-[#FFFCF7]">
      <div className="max-w-7xl mx-auto">

        {/* ENCABEZADO */}
        <div className="text-center mb-10">
          <p className="text-[#83AEC3] tracking-[0.3em] text-xs font-semibold mb-3">
            {isEnglish ? 'DISCOVER YOUR BEAUTY' : 'DESCUBRE TU BELLEZA'}
          </p>

          <h2 className="text-3xl md:text-4xl text-[#624D3F] font-semibold">
            {isEnglish
              ? 'A world of beauty just for you.'
              : 'Un mundo de belleza para ti.'}
          </h2>

          <p className="text-[#927F70] mt-3">
            {isEnglish
              ? 'Find inspiration in every detail.'
              : 'Encuentra inspiración en cada detalle.'}
          </p>
        </div>

        {/* CARRUSEL */}
        <div className="relative overflow-hidden rounded-3xl h-[300px] md:h-[480px] group">

          {images.map((image, index) => (
            <div
              key={image.url}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                current === index
                  ? 'opacity-100'
                  : 'opacity-0 pointer-events-none'
              }`}
            >
              <img
                src={image.url}
                alt={isEnglish ? image.titleEn : image.title}
                className="w-full h-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/10 to-transparent" />

              <div className="absolute inset-0 flex flex-col justify-center items-start px-8 md:px-20">

                <p className="text-white/80 text-xs tracking-[0.3em] mb-4">
                  DREAMY BEAUTY
                </p>

                <h3 className="text-white text-3xl md:text-6xl font-semibold max-w-xl">
                  {isEnglish ? image.titleEn : image.title}
                </h3>

                <p className="text-white text-sm md:text-lg mt-5">
                  {isEnglish ? image.subtitleEn : image.subtitle}
                </p>

              </div>
            </div>
          ))}

          {/* ANTERIOR */}
          <button
            type="button"
            onClick={previous}
            aria-label={isEnglish ? 'Previous image' : 'Imagen anterior'}
            className="absolute left-4 md:left-7 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/80 hover:bg-white text-[#624D3F] text-2xl transition opacity-100 md:opacity-0 md:group-hover:opacity-100"
          >
            ‹
          </button>

          {/* SIGUIENTE */}
          <button
            type="button"
            onClick={next}
            aria-label={isEnglish ? 'Next image' : 'Imagen siguiente'}
            className="absolute right-4 md:right-7 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/80 hover:bg-white text-[#624D3F] text-2xl transition opacity-100 md:opacity-0 md:group-hover:opacity-100"
          >
            ›
          </button>

          {/* INDICADORES */}
          <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-2">
            {images.map((image, index) => (
              <button
                type="button"
                key={image.url}
                onClick={() => setCurrent(index)}
                aria-label={
                  isEnglish
                    ? `Go to image ${index + 1}`
                    : `Ir a imagen ${index + 1}`
                }
                aria-current={current === index ? 'true' : undefined}
                className={`h-2 rounded-full transition-all duration-300 ${
                  current === index
                    ? 'w-8 bg-white'
                    : 'w-2 bg-white/60 hover:bg-white'
                }`}
              />
            ))}
          </div>

        </div>

        {/* CONTADOR */}
        <p className="text-center text-xs text-[#A18F81] mt-5 tracking-widest">
          {String(current + 1).padStart(2, '0')} / {images.length}
        </p>

      </div>
    </section>
  )
}
