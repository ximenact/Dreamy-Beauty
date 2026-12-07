
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react'

import RegisterModal from '../components/auth/RegisterModal'
import { validateLogin } from '../utils/authValidation'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'


import { useForm, useLogin, usePassword } from '../hooks'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const { language } = useLanguage()

  const en = language === 'en'

  // HOOK PERSONALIZADO: useForm
  const {
    values,
    errors,
    handleChange,
    validateForm,
  } = useForm(
    {
      email: '',
      password: '',
      rememberMe: false,
    },
    validateLogin
  )

  // HOOK PERSONALIZADO: usePassword
  const {
    showPassword,
    togglePassword,
  } = usePassword()

  // HOOK PERSONALIZADO: useLogin
  const {
    loading,
    serverMessage,
    setServerMessage,
    handleLogin,
  } = useLogin(login, navigate, language)

  const [showRegister, setShowRegister] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setServerMessage('')

    if (!validateForm()) return

    await handleLogin(values)
  }

  return (
    <main className="min-h-screen bg-[#FDFBF7] px-5 py-16 text-[#6B5343]">
      <div className="mx-auto max-w-md rounded-3xl border border-[#E9DED3] bg-white p-8 shadow-sm md:p-10">
        <div className="mb-8 text-center">
          <p className="text-sm font-semibold tracking-[0.35em] text-[#85B5CD]">
            DREAMY BEAUTY
          </p>

          <h1 className="mt-4 text-3xl font-bold">
            {en ? 'Welcome back!' : '¡Bienvenida de nuevo!'}
          </h1>

          <p className="mt-3 text-sm text-[#9A897C]">
            {en
              ? 'Log in to enjoy your experience.'
              : 'Inicia sesión para disfrutar de tu experiencia.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold">
              {en ? 'Email address' : 'Correo electrónico'}
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-[#E9DED3] px-4 py-3 focus-within:border-[#85B5CD]">
              <Mail size={19} className="text-[#85B5CD]" />

              <input
                type="email"
                name="email"
                value={values.email}
                onChange={handleChange}
                placeholder="correo@ejemplo.com"
                maxLength={100}
                autoComplete="email"
                required
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>

            {errors.email && (
              <p className="mt-1 text-xs text-red-500">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              {en ? 'Password' : 'Contraseña'}
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-[#E9DED3] px-4 py-3 focus-within:border-[#85B5CD]">
              <LockKeyhole size={19} className="text-[#85B5CD]" />

              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={values.password}
                onChange={handleChange}
                placeholder={
                  en ? 'Enter your password' : 'Ingresa tu contraseña'
                }
                autoComplete="current-password"
                required
                className="w-full bg-transparent text-sm outline-none"
              />

              <button
                type="button"
                onClick={togglePassword}
                aria-label={
                  en
                    ? 'Show or hide password'
                    : 'Mostrar u ocultar contraseña'
                }
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            {errors.password && (
              <p className="mt-1 text-xs text-red-500">
                {errors.password}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="rememberMe"
                checked={values.rememberMe}
                onChange={handleChange}
                className="accent-[#85B5CD]"
              />
              {en ? 'Remember me' : 'Recordarme'}
            </label>

            <Link
              to="/recuperar-contrasena"
              className="font-medium text-[#85B5CD] hover:underline"
            >
              {en ? 'Forgot your password?' : '¿Olvidaste tu contraseña?'}
            </Link>
          </div>

          {serverMessage && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {serverMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#A9D0E3] py-3 font-semibold text-[#594A40] transition hover:bg-[#91BED4] disabled:opacity-60"
          >
            {loading
              ? (en ? 'Logging in...' : 'Iniciando sesión...')
              : (en ? 'Log in' : 'Iniciar sesión')}
          </button>
        </form>

        <div className="mt-7 text-center text-sm">
          <span className="text-[#9A897C]">
            {en
              ? "Don't have an account yet? "
              : '¿Aún no tienes una cuenta? '}
          </span>

          <button
            type="button"
            onClick={() => setShowRegister(true)}
            className="font-semibold text-[#85B5CD] hover:underline"
          >
            {en ? 'Sign up' : 'Regístrate'}
          </button>
        </div>
      </div>

      {showRegister && (
        <RegisterModal
          isOpen={showRegister}
          onClose={() => setShowRegister(false)}
          onRegistered={() => setShowRegister(false)}
        />
      )}
    </main>
  )
}
