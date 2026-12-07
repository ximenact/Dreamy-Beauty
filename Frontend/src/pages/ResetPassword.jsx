
import { useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, LockKeyhole } from 'lucide-react'
import { restablecerContrasena } from '../services/api'
import { useLanguage } from '../context/LanguageContext'

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { language } = useLanguage()

  const en = language === 'en'
  const token = searchParams.get('token')

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')
    setSuccess(false)

    if (!token) {
      setMessage(
        en
          ? 'The recovery link is invalid.'
          : 'El enlace de recuperación no es válido.'
      )
      return
    }

    if (password.length < 8) {
      setMessage(
        en
          ? 'Your password must contain at least 8 characters.'
          : 'La contraseña debe tener mínimo 8 caracteres.'
      )
      return
    }

    if (password !== confirmPassword) {
      setMessage(
        en
          ? 'Passwords do not match.'
          : 'Las contraseñas no coinciden.'
      )
      return
    }

    setLoading(true)

    try {
      await restablecerContrasena(token, password)

      setMessage(
        en
          ? 'Your password has been changed successfully.'
          : 'Tu contraseña se cambió correctamente.'
      )

      setSuccess(true)
      setPassword('')
      setConfirmPassword('')
    } catch (error) {
      setMessage(
        en
          ? 'Unable to change your password. The link may have expired.'
          : error.message || 'No fue posible cambiar la contraseña.'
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
          <LockKeyhole size={25} />
        </div>

        <p className="text-xs font-semibold tracking-[0.3em] text-[#85B5CD]">
          DREAMY BEAUTY
        </p>

        <h1 className="mt-3 text-3xl font-semibold text-[#6B5343]">
          {en ? 'New password' : 'Nueva contraseña'}
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#927D6D]">
          {en
            ? 'Enter your new password and confirm it to regain access to your account.'
            : 'Escribe tu nueva contraseña y confírmala para recuperar el acceso a tu cuenta.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#6B5343]">
              {en ? 'New password' : 'Nueva contraseña'}
            </label>

            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={en ? 'At least 8 characters' : 'Mínimo 8 caracteres'}
              minLength={8}
              maxLength={64}
              autoComplete="new-password"
              required
              className="w-full rounded-xl border border-[#E5D9CD] px-4 py-3 text-sm outline-none transition focus:border-[#85B5CD]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#6B5343]">
              {en ? 'Confirm password' : 'Confirmar contraseña'}
            </label>

            <input
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder={en ? 'Repeat your password' : 'Repite tu contraseña'}
              minLength={8}
              maxLength={64}
              autoComplete="new-password"
              required
              className="w-full rounded-xl border border-[#E5D9CD] px-4 py-3 text-sm outline-none transition focus:border-[#85B5CD]"
            />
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

          {success ? (
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full rounded-full bg-[#85B5CD] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#6B9CB5]"
            >
              {en ? 'Go to login' : 'Ir al inicio de sesión'}
            </button>
          ) : (
            <button
              type="submit"
              disabled={loading || !token}
              className="w-full rounded-full bg-[#85B5CD] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#6B9CB5] disabled:opacity-60"
            >
              {loading
                ? (en ? 'Updating...' : 'Actualizando...')
                : (en ? 'Change password' : 'Cambiar contraseña')}
            </button>
          )}
        </form>
      </div>
    </section>
  )
}
