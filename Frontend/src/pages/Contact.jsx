
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Clock,
  MessageCircle,
  Heart,
  ArrowRight,
} from 'lucide-react'

import SectionTitle from '../components/common/SectionTitle'
import { useLanguage } from '../context/LanguageContext'

export default function Contact() {
  const { language } = useLanguage()
  const en = language === 'en'
  const t = (es, english) => (en ? english : es)

  const [form, setForm] = useState({
    nombre: '',
    correo: '',
    asunto: '',
    mensaje: '',
  })

  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)

  const handleChange = (e) => {
    setForm((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }))

    setMessage('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (
      !form.nombre.trim() ||
      !form.correo.trim() ||
      !form.asunto.trim() ||
      !form.mensaje.trim()
    ) {
      setSuccess(false)
      setMessage(
        t(
          'Por favor, completa todos los campos.',
          'Please complete all fields.'
        )
      )
      return
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(form.correo)) {
      setSuccess(false)
      setMessage(
        t(
          'Ingresa un correo electrónico válido.',
          'Please enter a valid email address.'
        )
      )
      return
    }

    setSuccess(true)
    setMessage(
      t(
        '¡Gracias por escribirnos! Tu mensaje ha sido preparado.',
        'Thank you for contacting us! Your message has been prepared.'
      )
    )

    setForm({
      nombre: '',
      correo: '',
      asunto: '',
      mensaje: '',
    })
  }

  const whatsappMessage = encodeURIComponent(
    t(
      'Hola, quisiera recibir información sobre Dreamy Beauty.',
      'Hello, I would like to receive information about Dreamy Beauty.'
    )
  )

  return (
    <main className="min-h-screen bg-[#FFFCF7]">

      {/* HERO */}
      <section className="bg-[#EAF4F8] px-6 py-24 text-center">
        <p className="text-xs font-semibold tracking-[0.35em] text-[#83AEC3]">
          {t('CONTÁCTANOS', 'GET IN TOUCH')}
        </p>

        <h1 className="mt-5 text-4xl font-semibold text-[#624D3F] sm:text-5xl">
          {t('Estamos aquí para ti', 'We are here for you')}
        </h1>

        <p className="mx-auto mt-6 max-w-2xl leading-8 text-[#927F70]">
          {t(
            'Nos encanta escucharte. Si tienes preguntas, sugerencias o necesitas ayuda con nuestros productos, estaremos encantados de atenderte.',
            'We love hearing from you. If you have questions, suggestions, or need help with our products, we will be happy to assist you.'
          )}
        </p>
      </section>

      {/* CONTACTO Y FORMULARIO */}
      <section className="mx-auto max-w-6xl px-6 py-24">

        <SectionTitle
          subtitle={t('INFORMACIÓN DE CONTACTO', 'CONTACT INFORMATION')}
          title={t('Conectemos', "Let's connect")}
          description={t(
            'Encuentra nuestros canales de atención y cuéntanos cómo podemos ayudarte.',
            'Find our contact channels and tell us how we can help you.'
          )}
        />

        <div className="mt-14 grid gap-12 lg:grid-cols-2">

          {/* INFORMACIÓN */}
          <div className="space-y-6">

            <article className="flex items-center gap-5 rounded-3xl bg-[#F3EEE6] p-6 transition hover:-translate-y-1">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#EAF4F8]">
                <Mail size={23} className="text-[#83AEC3]" />
              </div>

              <div>
                <h3 className="font-semibold text-[#624D3F]">
                  {t('Correo electrónico', 'Email address')}
                </h3>

                <p className="mt-1 text-sm text-[#927F70]">
                  contacto@dreamybeauty.com
                </p>
              </div>
            </article>

            <article className="flex items-center gap-5 rounded-3xl bg-[#F3EEE6] p-6 transition hover:-translate-y-1">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#EAF4F8]">
                <Phone size={23} className="text-[#83AEC3]" />
              </div>

              <div>
                <h3 className="font-semibold text-[#624D3F]">
                  {t('Teléfono', 'Phone')}
                </h3>

                <p className="mt-1 text-sm text-[#927F70]">
                  +57 300 000 0000
                </p>
              </div>
            </article>

            <article className="flex items-center gap-5 rounded-3xl bg-[#F3EEE6] p-6 transition hover:-translate-y-1">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#EAF4F8]">
                <MapPin size={23} className="text-[#83AEC3]" />
              </div>

              <div>
                <h3 className="font-semibold text-[#624D3F]">
                  {t('Ubicación', 'Location')}
                </h3>

                <p className="mt-1 text-sm text-[#927F70]">
                  Colombia
                </p>
              </div>
            </article>

            <article className="flex items-center gap-5 rounded-3xl bg-[#F3EEE6] p-6">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#EAF4F8]">
                <Clock size={23} className="text-[#83AEC3]" />
              </div>

              <div>
                <h3 className="font-semibold text-[#624D3F]">
                  {t('Atención al cliente', 'Customer service')}
                </h3>

                <p className="mt-1 text-sm text-[#927F70]">
                  {t(
                    'Lunes a viernes: 8:00 a. m. - 5:00 p. m.',
                    'Monday to Friday: 8:00 AM - 5:00 PM'
                  )}
                </p>
              </div>
            </article>

            {/* REDES */}
            <div className="rounded-3xl bg-[#EAF4F8] p-7">
              <h3 className="text-lg font-semibold text-[#624D3F]">
                {t('Síguenos y conversemos', "Follow us and let's talk")}
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#927F70]">
                {t(
                  'Queremos compartir contigo novedades, consejos y momentos especiales de belleza.',
                  'We want to share news, tips, and special beauty moments with you.'
                )}
              </p>

              <div className="mt-5 flex flex-wrap gap-3">

                <a
                  href="https://www.instagram.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-[#624D3F] transition hover:bg-[#F3EEE6]"
                >
                  <span className="text-lg font-bold">@</span>
                  Instagram
                </a>

                <a
                  href={`https://wa.me/?text=${whatsappMessage}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-[#624D3F] transition hover:bg-[#F3EEE6]"
                >
                  <MessageCircle size={18} />
                  WhatsApp
                </a>

              </div>
            </div>
          </div>

          {/* FORMULARIO */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-3xl bg-[#F3EEE6] p-7 sm:p-9"
          >
            <p className="text-xs font-semibold tracking-[0.25em] text-[#83AEC3]">
              {t('ENVÍANOS UN MENSAJE', 'SEND US A MESSAGE')}
            </p>

            <h2 className="mt-3 text-2xl font-semibold text-[#624D3F]">
              {t('Envíanos un mensaje', 'Send us a message')}
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#927F70]">
              {t(
                'Completa el siguiente formulario y cuéntanos qué necesitas.',
                'Complete the following form and tell us what you need.'
              )}
            </p>

            <div className="mt-7 space-y-5">

              <div>
                <label
                  htmlFor="nombre"
                  className="mb-2 block text-sm font-medium text-[#624D3F]"
                >
                  {t('Nombre completo', 'Full name')}
                </label>

                <input
                  id="nombre"
                  type="text"
                  name="nombre"
                  value={form.nombre}
                  onChange={handleChange}
                  placeholder={t('Escribe tu nombre', 'Enter your name')}
                  maxLength={100}
                  required
                  className="w-full rounded-xl bg-white p-4 text-sm outline-none transition focus:ring-2 focus:ring-[#B9DDF0]"
                />
              </div>

              <div>
                <label
                  htmlFor="correo"
                  className="mb-2 block text-sm font-medium text-[#624D3F]"
                >
                  {t('Correo electrónico', 'Email address')}
                </label>

                <input
                  id="correo"
                  type="email"
                  name="correo"
                  value={form.correo}
                  onChange={handleChange}
                  placeholder="correo@ejemplo.com"
                  maxLength={150}
                  required
                  className="w-full rounded-xl bg-white p-4 text-sm outline-none transition focus:ring-2 focus:ring-[#B9DDF0]"
                />
              </div>

              <div>
                <label
                  htmlFor="asunto"
                  className="mb-2 block text-sm font-medium text-[#624D3F]"
                >
                  {t('Asunto', 'Subject')}
                </label>

                <select
                  id="asunto"
                  name="asunto"
                  value={form.asunto}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl bg-white p-4 text-sm text-[#927F70] outline-none focus:ring-2 focus:ring-[#B9DDF0]"
                >
                  <option value="">
                    {t('Selecciona un asunto', 'Select a subject')}
                  </option>

                  <option value="Información sobre productos">
                    {t('Información sobre productos', 'Product information')}
                  </option>

                  <option value="Pedidos y compras">
                    {t('Pedidos y compras', 'Orders and purchases')}
                  </option>

                  <option value="Devoluciones">
                    {t('Devoluciones', 'Returns')}
                  </option>

                  <option value="Sugerencias">
                    {t('Sugerencias', 'Suggestions')}
                  </option>

                  <option value="Otro">
                    {t('Otro', 'Other')}
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="mensaje"
                  className="mb-2 block text-sm font-medium text-[#624D3F]"
                >
                  {t('Tu mensaje', 'Your message')}
                </label>

                <textarea
                  id="mensaje"
                  name="mensaje"
                  value={form.mensaje}
                  onChange={handleChange}
                  placeholder={t(
                    'Escribe tu mensaje...',
                    'Write your message...'
                  )}
                  rows={5}
                  maxLength={1000}
                  required
                  className="w-full resize-none rounded-xl bg-white p-4 text-sm outline-none transition focus:ring-2 focus:ring-[#B9DDF0]"
                />
              </div>

            </div>

            {message && (
              <p
                role="status"
                className={`mt-5 rounded-xl p-3 text-sm ${
                  success
                    ? 'bg-[#EAF4F8] text-[#527D91]'
                    : 'bg-red-50 text-red-600'
                }`}
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              className="mt-6 flex w-full items-center justify-center gap-3 rounded-full bg-[#A9D0E3] py-4 font-semibold text-[#594A40] transition hover:bg-[#91BDD3]"
            >
              {t('Enviar mensaje', 'Send message')}
              <Send size={18} />
            </button>

            <p className="mt-4 text-center text-xs text-[#927F70]">
              {t(
                'Gracias por confiar en Dreamy Beauty.',
                'Thank you for trusting Dreamy Beauty.'
              )}
            </p>
          </form>

        </div>
      </section>

      {/* UBICACIÓN */}
      <section className="bg-[#F3EEE6] px-6 py-20">
        <div className="mx-auto max-w-6xl">

          <div className="mb-10 text-center">
            <MapPin size={30} className="mx-auto text-[#83AEC3]" />

            <h2 className="mt-4 text-3xl font-semibold text-[#624D3F]">
              {t('Nuestra ubicación', 'Our location')}
            </h2>

            <p className="mt-3 text-sm text-[#927F70]">
              Dreamy Beauty, Colombia.
            </p>
          </div>

          <div className="overflow-hidden rounded-3xl shadow-sm">
            <iframe
              title={t('Mapa de Colombia', 'Map of Colombia')}
              src="https://maps.google.com/maps?q=Colombia&t=&z=5&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="350"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>

        </div>
      </section>

      {/* CIERRE */}
      <section className="px-6 py-20 text-center">
        <Heart size={30} className="mx-auto text-[#83AEC3]" />

        <h2 className="mt-5 text-3xl font-semibold text-[#624D3F]">
          {t(
            'Gracias por ser parte de Dreamy Beauty.',
            'Thank you for being part of Dreamy Beauty.'
          )}
        </h2>

        <p className="mx-auto mt-4 max-w-xl leading-7 text-[#927F70]">
          {t(
            'Estamos felices de acompañarte en cada paso de tu rutina de belleza.',
            'We are happy to accompany you every step of your beauty routine.'
          )}
        </p>

        <Link
          to="/catalogo"
          className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#A9D0E3] px-8 py-4 font-semibold text-[#594A40] transition hover:bg-[#91BDD3]"
        >
          {t('Explorar productos', 'Explore products')}
          <ArrowRight size={18} />
        </Link>
      </section>

    </main>
  )
}
