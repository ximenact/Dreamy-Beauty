
import { Link } from 'react-router-dom'
import {
  Heart,
  Sparkles,
  Gem,
  Leaf,
  Star,
  ArrowRight,
} from 'lucide-react'

import SectionTitle from '../components/common/SectionTitle'
import { useLanguage } from '../context/LanguageContext'

export default function About() {
  const { language } = useLanguage()
  const en = language === 'en'
  const t = (es, english) => (en ? english : es)

  const values = [
    {
      icon: Heart,
      title: t('Autenticidad', 'Authenticity'),
      description: t(
        'Creemos que cada persona tiene una belleza única que merece ser celebrada.',
        'We believe everyone has a unique beauty that deserves to be celebrated.'
      ),
    },
    {
      icon: Leaf,
      title: t('Bienestar', 'Well-being'),
      description: t(
        'Promovemos el cuidado personal como una forma de amor propio.',
        'We promote personal care as a way of practicing self-love.'
      ),
    },
    {
      icon: Gem,
      title: t('Calidad', 'Quality'),
      description: t(
        'Buscamos ofrecer productos seleccionados para acompañar tu rutina de belleza.',
        'We strive to offer carefully selected products to complement your beauty routine.'
      ),
    },
  ]

  return (
    <main className="min-h-screen bg-[#FFFCF7]">

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#EAF4F8] px-6 py-28 text-center">
        <div className="absolute -left-16 top-10 h-56 w-56 rounded-full bg-white/40 blur-3xl" />
        <div className="absolute -right-16 bottom-0 h-64 w-64 rounded-full bg-[#C8E0EC]/50 blur-3xl" />

        <div className="relative mx-auto max-w-3xl">
          <p className="mb-5 text-xs font-semibold tracking-[0.35em] text-[#719BB0]">
            {t('NUESTRA HISTORIA', 'OUR STORY')}
          </p>

          <h1 className="text-4xl font-semibold leading-tight text-[#624D3F] sm:text-5xl md:text-6xl">
            {t(
              'La belleza comienza cuando te sientes bien contigo.',
              'Beauty begins when you feel good about yourself.'
            )}
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-[#927F70]">
            {t(
              'Bienvenida a Dreamy Beauty, un espacio donde el maquillaje, el skincare y el amor propio se encuentran para crear momentos especiales.',
              'Welcome to Dreamy Beauty, a space where makeup, skincare, and self-love come together to create special moments.'
            )}
          </p>

          <Link
            to="/catalogo"
            className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#A9D0E3] px-8 py-4 font-semibold text-[#594A40] transition hover:bg-[#91BDD3]"
          >
            {t('Descubrir productos', 'Discover products')}
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* NUESTRA HISTORIA */}
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 py-24 md:grid-cols-2">
        <div className="relative">
          <div className="overflow-hidden rounded-[2rem] bg-[#EAF4F8] p-5">
            <img
              src="https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=1000&q=85"
              alt={t(
                'Productos de maquillaje y cuidado personal',
                'Makeup and personal care products'
              )}
              className="h-[430px] w-full rounded-[1.5rem] object-cover"
            />
          </div>

          <div className="absolute -bottom-6 -right-2 rounded-2xl bg-[#F3EEE6] p-5 shadow-md sm:right-0">
            <Sparkles className="mb-2 text-[#83AEC3]" size={26} />
            <p className="text-sm font-semibold text-[#624D3F]">
              Beauty is self-love
            </p>
          </div>
        </div>

        <div>
          <p className="mb-4 text-xs font-semibold tracking-[0.3em] text-[#83AEC3]">
            {t('QUIÉNES SOMOS', 'WHO WE ARE')}
          </p>

          <h2 className="text-3xl font-semibold leading-tight text-[#624D3F] sm:text-4xl">
            {t(
              'Un pequeño espacio dedicado a tu belleza.',
              'A little space dedicated to your beauty.'
            )}
          </h2>

          <p className="mt-6 leading-8 text-[#927F70]">
            {t(
              'Dreamy Beauty nace de la idea de que cuidarnos también es una manera de expresarnos. Queremos acercarte al mundo del maquillaje y el cuidado de la piel mediante una experiencia de compra agradable, sencilla y especial.',
              'Dreamy Beauty was born from the idea that taking care of ourselves is also a way of expressing who we are. We want to bring you closer to the world of makeup and skincare through a pleasant, simple, and special shopping experience.'
            )}
          </p>

          <p className="mt-5 leading-8 text-[#927F70]">
            {t(
              'Creemos que no se trata de cambiar quién eres, sino de encontrar productos que te permitan sentirte cómoda, segura y feliz con tu propia esencia.',
              'We believe it is not about changing who you are, but about finding products that help you feel comfortable, confident, and happy with your true self.'
            )}
          </p>

          <div className="mt-8 flex items-center gap-3 text-[#719BB0]">
            <Heart size={21} />
            <span className="text-sm font-semibold">
              {t('Tu belleza, tus reglas.', 'Your beauty, your rules.')}
            </span>
          </div>
        </div>
      </section>

      {/* MISIÓN Y VISIÓN */}
      <section className="bg-[#F3EEE6] px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <SectionTitle
            subtitle={t('NUESTRO PROPÓSITO', 'OUR PURPOSE')}
            title={t('Lo que nos inspira', 'What inspires us')}
            description={t(
              'Cada detalle de Dreamy Beauty está pensado para hacer del cuidado personal una experiencia especial.',
              'Every detail of Dreamy Beauty is designed to make personal care a special experience.'
            )}
          />

          <div className="mt-14 grid gap-7 md:grid-cols-2">
            <article className="rounded-3xl bg-[#FFFCF7] p-9 sm:p-12">
              <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF4F8]">
                <Heart size={27} className="text-[#719BB0]" />
              </div>

              <p className="text-xs font-semibold tracking-[0.25em] text-[#83AEC3]">
                {t('NUESTRA MISIÓN', 'OUR MISSION')}
              </p>

              <h3 className="mt-3 text-2xl font-semibold text-[#624D3F]">
                {t('Nuestra misión', 'Our mission')}
              </h3>

              <p className="mt-5 leading-8 text-[#927F70]">
                {t(
                  'Ofrecer productos de maquillaje y cuidado personal que permitan a nuestros clientes disfrutar de su rutina de belleza, expresar su individualidad y fortalecer su confianza.',
                  'To offer makeup and personal care products that allow our customers to enjoy their beauty routines, express their individuality, and strengthen their confidence.'
                )}
              </p>
            </article>

            <article className="rounded-3xl bg-[#FFFCF7] p-9 sm:p-12">
              <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-full bg-[#F3EEE6]">
                <Star size={27} className="text-[#A58E7C]" />
              </div>

              <p className="text-xs font-semibold tracking-[0.25em] text-[#83AEC3]">
                {t('NUESTRA VISIÓN', 'OUR VISION')}
              </p>

              <h3 className="mt-3 text-2xl font-semibold text-[#624D3F]">
                {t('Nuestra visión', 'Our vision')}
              </h3>

              <p className="mt-5 leading-8 text-[#927F70]">
                {t(
                  'Ser una tienda de belleza reconocida por brindar una experiencia de compra cercana, confiable y agradable, convirtiéndonos en un referente para quienes disfrutan del maquillaje y el skincare.',
                  'To become a beauty store recognized for providing a welcoming, trustworthy, and enjoyable shopping experience, becoming a reference for those who love makeup and skincare.'
                )}
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* VALORES */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <SectionTitle
          subtitle={t('EN LO QUE CREEMOS', 'WHAT WE BELIEVE')}
          title={t('Nuestros valores', 'Our values')}
          description={t(
            'Los principios que hacen parte de nuestra identidad y de cada experiencia que queremos ofrecer.',
            'The principles that are part of our identity and every experience we want to offer.'
          )}
        />

        <div className="mt-14 grid gap-7 sm:grid-cols-2 md:grid-cols-3">
          {values.map((item, index) => {
            const Icon = item.icon

            return (
              <article
                key={index}
                className="rounded-3xl border border-[#EFE5DA] bg-white p-9 text-center transition duration-300 hover:-translate-y-2 hover:shadow-lg"
              >
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF4F8]">
                  <Icon size={28} className="text-[#719BB0]" />
                </div>

                <h3 className="text-xl font-semibold text-[#624D3F]">
                  {item.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-[#927F70]">
                  {item.description}
                </p>
              </article>
            )
          })}
        </div>
      </section>

      {/* CIERRE */}
      <section className="bg-[#EAF4F8] px-6 py-20 text-center">
        <Sparkles size={32} className="mx-auto text-[#83AEC3]" />

        <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-semibold text-[#624D3F] sm:text-4xl">
          {t(
            'Haz de tu rutina un momento para ti.',
            'Make your routine a moment for yourself.'
          )}
        </h2>

        <p className="mx-auto mt-5 max-w-xl leading-7 text-[#927F70]">
          {t(
            'Descubre productos que acompañen tu estilo y hagan especial cada momento de cuidado personal.',
            'Discover products that complement your style and make every personal care moment special.'
          )}
        </p>

        <Link
          to="/catalogo"
          className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#A9D0E3] px-8 py-4 font-semibold text-[#594A40] transition hover:bg-[#91BDD3]"
        >
          {t('Explorar catálogo', 'Explore catalog')}
          <ArrowRight size={18} />
        </Link>
      </section>
    </main>
  )
}
