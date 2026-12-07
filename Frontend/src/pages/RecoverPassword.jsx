
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Mail } from 'lucide-react'
import { validateRecovery } from '../utils/authValidation'
import { solicitarRecuperacion } from '../services/api'
import { useLanguage } from '../context/LanguageContext'

export default function RecoverPassword() {
  const { language } = useLanguage()
  const en = language === 'en'

  const [email, setEmail] = useState('')
  const [touched, setTouched] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const errors = validateRecovery({ email })
  const emailError = (touched || submitted) ? errors.email : ''

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitted(true)
    setMessage('')
    setSuccess(false)

    if (Object.keys(validateRecovery({ email })).length > 0) {
      setMessage(
        en
          ? 'Please enter a valid email address.'
          : 'Verifica que hayas ingresado un correo válido.'
      )
      return
    }

    setLoading(true)

    try {
      const respuesta = await solicitarRecuperacion(email.trim().toLowerCase())
      setMessage(
        en
          ? 'If the account exists, you will receive recovery instructions.'
          : respuesta.mensaje
      )
      setSuccess(true)
    } catch (error) {
      setMessage(
        en
          ? 'Unable to send the request. Please try again.'
          : error.message || 'No fue posible enviar la solicitud.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="flex min-h-[75vh] items-center justify-center bg-[#FDFBF7] px-5 py-16">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-lg sm:p-10">
        <Link
          to="/login"
          className="mb-8 inline-flex items-center gap-2 text-sm text-[#85B5CD] hover:underline"
        >
          <ArrowLeft size={17} />
          {en ? 'Back to login' : 'Volver al inicio de sesión'}
        </Link>

        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF3F7] text-[#6B9CB5]">
          <Mail size={25} />
        </div>

        <p className="text-xs font-semibold tracking-[0.3em] text-[#85B5CD]">
          DREAMY BEAUTY
        </p>

        <h1 className="mt-3 text-3xl font-semibold text-[#6B5343]">
          {en ? 'Recover password' : 'Recuperar contraseña'}
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#927D6D]">
          {en
            ? 'Enter the email address associated with your account. We will send you a link to create a new password.'
            : 'Ingresa el correo electrónico asociado a tu cuenta. Te enviaremos un enlace para crear una contraseña nueva.'}
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
          <div>
            <label htmlFor="recovery-email" className="mb-2 block text-sm font-medium text-[#6B5343]">
              {en ? 'Email address' : 'Correo electrónico'}
            </label>

            <input
              id="recovery-email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setTouched(true)
                setMessage('')
                setSuccess(false)
              }}
              onBlur={() => setTouched(true)}
              placeholder="correo@ejemplo.com"
              maxLength={100}
              autoComplete="email"
              className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition ${
                emailError
                  ? 'border-red-400'
                  : 'border-[#E5D9CD] focus:border-[#85B5CD]'
              }`}
            />

            {emailError && (
              <p className="mt-1 text-xs text-red-500">
                {emailError}
              </p>
            )}
          </div>

          {message && (
            <p className={`rounded-xl p-3 text-sm ${
              success
                ? 'bg-[#EAF3F7] text-[#527D91]'
                : 'bg-red-50 text-red-600'
            }`}>
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#85B5CD] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#6B9CB5] disabled:opacity-60"
          >
            {loading
              ? (en ? 'Sending...' : 'Enviando...')
              : (en ? 'Recover password' : 'Recuperar contraseña')}
          </button>
        </form>
      </div>
    </section>
  )
}
