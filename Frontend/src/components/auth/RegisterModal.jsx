
import { useCallback, useEffect, useMemo, useState } from 'react'
import { X, UserPlus, Check, Circle } from 'lucide-react'
import { validateRegister } from '../../utils/authValidation'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'

const initialValues = {
  name: '',
  lastName: '',
  documentType: 'CC',
  documentNumber: '',
  address: '',
  phone: '',
  email: '',
  password: '',
  confirmPassword: '',
  dataTreatment: false,
}

function normalize(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

function FormField({
  label,
  name,
  value,
  onChange,
  error,
  maxLength,
  ...props
}) {
  const en = props.language === 'en'
  const { language, ...inputProps } = props

  const limitReached =
    maxLength && value.length >= maxLength

  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1.5 block text-sm font-medium text-[#6B5343]"
      >
        {label}
      </label>

      <input
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        aria-describedby={`${name}-counter ${name}-error`}
        className={`w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition ${
          error
            ? 'border-red-400 focus:ring-2 focus:ring-red-100'
            : limitReached
              ? 'border-amber-400 focus:ring-2 focus:ring-amber-100'
              : 'border-[#E5D9CD] focus:border-[#85B5CD] focus:ring-2 focus:ring-[#DCECF3]'
        }`}
        {...inputProps}
      />

      <div className="mt-1 flex items-start justify-between gap-2">
        <div className="min-h-4">
          {error && (
            <p
              id={`${name}-error`}
              className="text-xs text-red-500"
            >
              {error}
            </p>
          )}

          {!error && limitReached && (
            <p className="text-xs text-amber-600">
              {en
                ? 'You have reached the character limit.'
                : 'Has alcanzado el límite de caracteres.'}
            </p>
          )}
        </div>

        {maxLength && (
          <span
            id={`${name}-counter`}
            aria-live="polite"
            className={`shrink-0 text-xs ${
              limitReached
                ? 'font-semibold text-amber-600'
                : 'text-[#A18E80]'
            }`}
          >
            {value.length}/{maxLength}
          </span>
        )}
      </div>
    </div>
  )
}

function PasswordRequirement({ fulfilled, children }) {
  return (
    <li
      className={`flex items-center gap-2 transition-colors ${
        fulfilled ? 'text-green-700' : 'text-[#927D6D]'
      }`}
    >
      {fulfilled ? (
        <Check size={14} className="shrink-0" />
      ) : (
        <Circle size={12} className="shrink-0" />
      )}
      <span>{children}</span>
    </li>
  )
}

export default function RegisterModal({
  isOpen = true,
  onClose,
  onRegistered,
}) {
  const { register } = useAuth()
  const { language } = useLanguage()

  const en = language === 'en'

  const [values, setValues] = useState(initialValues)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const errors = useMemo(
    () => validateRegister(values),
    [values]
  )

  const personalWords = useMemo(
    () =>
      `${values.name} ${values.lastName}`
        .split(/\s+/)
        .map(normalize)
        .filter((word) => word.length >= 3),
    [values.name, values.lastName]
  )

  const normalizedPassword = useMemo(
    () => normalize(values.password),
    [values.password]
  )

  const passwordChecks = useMemo(
    () => ({
      length:
        values.password.length >= 10 &&
        values.password.length <= 32,
      uppercase: /[A-Z]/.test(values.password),
      lowercase: /[a-z]/.test(values.password),
      number: /[0-9]/.test(values.password),
      special: /[^A-Za-z0-9]/.test(values.password),
      personal: !personalWords.some((word) =>
        normalizedPassword.includes(word)
      ),
    }),
    [values.password, personalWords, normalizedPassword]
  )

  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleEscape = (event) => {
      if (event.key === 'Escape' && !loading) {
        onClose?.()
      }
    }

    window.addEventListener('keydown', handleEscape)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, onClose, loading])

  const handleChange = useCallback((event) => {
    const { name, value, type, checked } = event.target

    setValues((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))

    setTouched((current) => ({
      ...current,
      [name]: true,
    }))

    setMessage('')
    setSuccess(false)
  }, [])

  const handleSubmit = useCallback(async (event) => {
    event.preventDefault()
    setSubmitted(true)
    setMessage('')

    const validationErrors = validateRegister(values)

    if (Object.keys(validationErrors).length > 0) {
      setMessage(
        en
          ? 'Please review the highlighted fields before continuing.'
          : 'Revisa los campos marcados antes de continuar.'
      )
      setSuccess(false)
      return
    }

    setLoading(true)

    try {
      const result = await register(values)

      if (!result.success) {
        setMessage(result.message)
        setSuccess(false)
        return
      }

      setSuccess(true)
      setMessage(
        en
          ? 'Your account was created successfully! You can now log in.'
          : '¡Tu cuenta fue creada correctamente! Ahora puedes iniciar sesión.'
      )

      onRegistered?.()
    } catch {
      setMessage(
        en
          ? 'Unable to create the account. Please try again.'
          : 'No fue posible crear la cuenta. Inténtalo nuevamente.'
      )
      setSuccess(false)
    } finally {
      setLoading(false)
    }
  }, [values, en, register, onRegistered])

  const showError = useCallback(
    (field) => (touched[field] || submitted) ? errors[field] : '',
    [touched, submitted, errors]
  )

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onClose?.()
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="register-title"
        className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-[#FDFBF7] p-6 shadow-2xl sm:p-9"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          aria-label={en ? 'Close registration' : 'Cerrar registro'}
          className="absolute right-5 top-5 rounded-full p-2 text-[#6B5343] transition hover:bg-[#EAF3F7] disabled:opacity-50"
        >
          <X size={22} />
        </button>

        <div className="mb-7 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#E5F1F6] text-[#6B9CB5]">
            <UserPlus size={23} />
          </div>

          <p className="text-xs font-semibold tracking-[0.25em] text-[#85B5CD]">
            DREAMY BEAUTY
          </p>

          <h2
            id="register-title"
            className="mt-2 text-2xl font-semibold text-[#6B5343]"
          >
            {en ? 'Create your account' : 'Crea tu cuenta'}
          </h2>

          <p className="mt-2 text-sm text-[#927D6D]">
            {en
              ? 'Complete your details to become part of our community.'
              : 'Completa tus datos para formar parte de nuestra comunidad.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label={en ? 'First name' : 'Nombre'}
              name="name"
              value={values.name}
              onChange={handleChange}
              error={showError('name')}
              maxLength={35}
              language={language}
              placeholder={en ? 'Your first name' : 'Tus nombres'}
              autoComplete="given-name"
            />

            <FormField
              label={en ? 'Last name' : 'Apellido'}
              name="lastName"
              value={values.lastName}
              onChange={handleChange}
              error={showError('lastName')}
              maxLength={35}
              language={language}
              placeholder={en ? 'Your last name' : 'Tus apellidos'}
              autoComplete="family-name"
            />

            <div>
              <label
                htmlFor="documentType"
                className="mb-1.5 block text-sm font-medium text-[#6B5343]"
              >
                {en ? 'Document type' : 'Tipo de documento'}
              </label>

              <select
                id="documentType"
                name="documentType"
                value={values.documentType}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#E5D9CD] bg-white px-4 py-3 text-sm outline-none focus:border-[#85B5CD]"
              >
                <option value="CC">
                  {en ? 'Citizenship ID' : 'Cédula de ciudadanía'}
                </option>
                <option value="TI">
                  {en ? 'Identity card' : 'Tarjeta de identidad'}
                </option>
                <option value="CE">
                  {en ? 'Foreigner ID' : 'Cédula de extranjería'}
                </option>
                <option value="Pasaporte">
                  {en ? 'Passport' : 'Pasaporte'}
                </option>
                <option value="PPT">
                  {en
                    ? 'Temporary Protection Permit'
                    : 'Permiso por protección temporal'}
                </option>
              </select>

              {showError('documentType') && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.documentType}
                </p>
              )}
            </div>

            <FormField
              label={en ? 'Document number' : 'Número de documento'}
              name="documentNumber"
              value={values.documentNumber}
              onChange={handleChange}
              error={showError('documentNumber')}
              maxLength={15}
              language={language}
              placeholder={en ? 'Document number' : 'Número de documento'}
            />

            <FormField
              label={en ? 'Address' : 'Dirección'}
              name="address"
              value={values.address}
              onChange={handleChange}
              error={showError('address')}
              maxLength={80}
              language={language}
              placeholder={en ? 'Your home address' : 'Tu dirección de residencia'}
              autoComplete="street-address"
            />

            <FormField
              label={en ? 'Phone number' : 'Teléfono'}
              name="phone"
              value={values.phone}
              onChange={handleChange}
              error={showError('phone')}
              maxLength={10}
              language={language}
              placeholder={en ? 'E.g. 3001234567' : 'Ej. 3001234567'}
              type="tel"
              autoComplete="tel"
            />

            <div className="sm:col-span-2">
              <FormField
                label={en ? 'Email address' : 'Correo electrónico'}
                name="email"
                value={values.email}
                onChange={handleChange}
                error={showError('email')}
                maxLength={80}
                language={language}
                placeholder="correo@ejemplo.com"
                type="email"
                autoComplete="email"
              />
            </div>

            <FormField
              label={en ? 'Password' : 'Contraseña'}
              name="password"
              value={values.password}
              onChange={handleChange}
              error={showError('password')}
              maxLength={32}
              language={language}
              placeholder={en ? 'Create a secure password' : 'Crea una contraseña segura'}
              type="password"
              autoComplete="new-password"
            />

            <FormField
              label={en ? 'Confirm password' : 'Confirmar contraseña'}
              name="confirmPassword"
              value={values.confirmPassword}
              onChange={handleChange}
              error={showError('confirmPassword')}
              maxLength={32}
              language={language}
              placeholder={en ? 'Repeat your password' : 'Repite tu contraseña'}
              type="password"
              autoComplete="new-password"
            />
          </div>

          <div className="mt-4 rounded-xl bg-[#F0F5F6] p-4 text-xs leading-5">
            <p className="mb-2 font-semibold text-[#6B5343]">
              {en
                ? 'Your password must contain:'
                : 'Tu contraseña debe contener:'}
            </p>

            <ul className="space-y-1">
              <PasswordRequirement fulfilled={passwordChecks.length}>
                {en ? 'Between 10 and 32 characters.' : 'Entre 10 y 32 caracteres.'}
              </PasswordRequirement>

              <PasswordRequirement fulfilled={passwordChecks.uppercase}>
                {en ? 'At least one uppercase letter.' : 'Al menos una letra mayúscula.'}
              </PasswordRequirement>

              <PasswordRequirement fulfilled={passwordChecks.lowercase}>
                {en ? 'At least one lowercase letter.' : 'Al menos una letra minúscula.'}
              </PasswordRequirement>

              <PasswordRequirement fulfilled={passwordChecks.number}>
                {en ? 'At least one number.' : 'Al menos un número.'}
              </PasswordRequirement>

              <PasswordRequirement fulfilled={passwordChecks.special}>
                {en ? 'At least one special character.' : 'Al menos un carácter especial.'}
              </PasswordRequirement>

              <PasswordRequirement fulfilled={passwordChecks.personal}>
                {en
                  ? 'Cannot contain your first or last name.'
                  : 'No puede contener tu nombre ni apellido.'}
              </PasswordRequirement>
            </ul>
          </div>

          <div className="mt-5">
            <label className="flex cursor-pointer items-start gap-3 text-sm text-[#6B5343]">
              <input
                type="checkbox"
                name="dataTreatment"
                checked={values.dataTreatment}
                onChange={handleChange}
                className="mt-1 accent-[#85B5CD]"
              />

              <span>
                {en
                  ? 'I agree to the processing of my personal data and Dreamy Beauty’s privacy policy.'
                  : 'Acepto el tratamiento de mis datos personales y la política de privacidad de Dreamy Beauty.'}
              </span>
            </label>

            {showError('dataTreatment') && (
              <p className="mt-1 text-xs text-red-500">
                {errors.dataTreatment}
              </p>
            )}
          </div>

          {message && (
            <p
              className={`mt-4 rounded-xl p-3 text-sm ${
                success
                  ? 'bg-[#EAF3F7] text-[#527D91]'
                  : 'bg-red-50 text-red-600'
              }`}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-full bg-[#85B5CD] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#6B9CB5] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? (en ? 'Creating account...' : 'Creando cuenta...')
              : (en ? 'Create account' : 'Crear cuenta')}
          </button>
        </form>
      </div>
    </div>
  )
}
