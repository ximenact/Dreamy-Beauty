
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const nameRegex = /^[\p{L}]+(?:[ '\-][\p{L}]+)*$/u
const documentRegex = /^[A-Za-z0-9-]+$/
const phoneRegex = /^\+?[0-9]{7,10}$/

const isEnglish = () => localStorage.getItem('dreamy-language') === 'en'

export function validateEmail(email) {
  const value = email.trim()
  const en = isEnglish()

  if (!value) return en ? 'Email is required.' : 'El correo electrónico es obligatorio.'
  if (value.length > 80) return en ? 'Email cannot exceed 80 characters.' : 'El correo no puede superar 80 caracteres.'
  if (!emailRegex.test(value)) return en ? 'Enter a valid email address.' : 'Ingresa un correo electrónico válido.'

  return ''
}

export function validateName(name, label = 'El nombre') {
  const value = name.trim()
  const en = isEnglish()
  const englishLabel = label === 'El apellido' ? 'Last name' : 'Name'

  if (!value) return en ? `${englishLabel} is required.` : `${label} es obligatorio.`
  if (value.length < 2) return en ? `${englishLabel} must have at least 2 characters.` : `${label} debe tener mínimo 2 caracteres.`
  if (value.length > 35) return en ? `${englishLabel} cannot exceed 35 characters.` : `${label} no puede superar 35 caracteres.`
  if (!nameRegex.test(value)) return en ? `${englishLabel} can only contain letters, spaces and hyphens.` : `${label} solo puede contener letras, espacios y guiones.`

  return ''
}

export function validateDocumentNumber(number) {
  const value = number.trim()
  const en = isEnglish()

  if (!value) return en ? 'Document number is required.' : 'El número de documento es obligatorio.'
  if (value.length < 5) return en ? 'Document number must have at least 5 characters.' : 'El documento debe tener mínimo 5 caracteres.'
  if (value.length > 15) return en ? 'Document number cannot exceed 15 characters.' : 'El documento no puede superar 15 caracteres.'
  if (!documentRegex.test(value)) return en ? 'Use only letters, numbers or hyphens.' : 'Usa únicamente letras, números o guiones.'

  return ''
}

export function validateAddress(address) {
  const value = address.trim()
  const en = isEnglish()

  if (!value) return en ? 'Address is required.' : 'La dirección es obligatoria.'
  if (value.length < 5) return en ? 'Address must have at least 5 characters.' : 'La dirección debe tener mínimo 5 caracteres.'
  if (value.length > 80) return en ? 'Address cannot exceed 80 characters.' : 'La dirección no puede superar 80 caracteres.'

  return ''
}

export function validatePhone(phone) {
  const value = phone.trim().replace(/[\s()-]/g, '')
  const en = isEnglish()

  if (!value) return en ? 'Phone number is required.' : 'El teléfono es obligatorio.'
  if (!phoneRegex.test(value)) return en ? 'Enter a valid phone number, with 7 to 10 digits.' : 'Ingresa un teléfono válido, de 7 a 10 dígitos.'

  return ''
}

export function validatePassword(password, name = '', lastName = '') {
  const en = isEnglish()

  if (!password) return en ? 'Password is required.' : 'La contraseña es obligatoria.'
  if (password.length < 10) return en ? 'Must contain at least 10 characters.' : 'Debe tener mínimo 10 caracteres.'
  if (password.length > 32) return en ? 'Cannot exceed 32 characters.' : 'No puede superar 32 caracteres.'
  if (!/[A-Z]/.test(password)) return en ? 'Must include at least one uppercase letter.' : 'Debe incluir al menos una letra mayúscula.'
  if (!/[a-z]/.test(password)) return en ? 'Must include at least one lowercase letter.' : 'Debe incluir al menos una letra minúscula.'
  if (!/[0-9]/.test(password)) return en ? 'Must include at least one number.' : 'Debe incluir al menos un número.'
  if (!/[^A-Za-z0-9]/.test(password)) return en ? 'Must include at least one special character.' : 'Debe incluir al menos un carácter especial.'

  const normalize = (text) =>
    text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

  const normalizedPassword = normalize(password)
  const personalWords = `${name} ${lastName}`
    .split(/\s+/)
    .map(normalize)
    .filter((word) => word.length >= 3)

  if (personalWords.some((word) => normalizedPassword.includes(word))) {
    return en
      ? 'Password cannot contain your first or last name.'
      : 'La contraseña no puede contener tu nombre ni tu apellido.'
  }

  return ''
}

export function validateConfirmPassword(password, confirmPassword) {
  const en = isEnglish()

  if (!confirmPassword) return en ? 'Please confirm your password.' : 'Confirma tu contraseña.'
  if (password !== confirmPassword) return en ? 'Passwords do not match.' : 'Las contraseñas no coinciden.'

  return ''
}

export function validateLogin(values) {
  const errors = {}

  const emailError = validateEmail(values.email)
  const passwordError = validatePassword(values.password)

  if (emailError) errors.email = emailError
  if (passwordError) errors.password = passwordError

  return errors
}

export function validateRecovery(values) {
  const errors = {}
  const emailError = validateEmail(values.email)

  if (emailError) errors.email = emailError

  return errors
}

export function validateRegister(values) {
  const errors = {}
  const en = isEnglish()

  const nameError = validateName(values.name, 'El nombre')
  const lastNameError = validateName(values.lastName, 'El apellido')
  const documentNumberError = validateDocumentNumber(values.documentNumber)
  const addressError = validateAddress(values.address)
  const phoneError = validatePhone(values.phone)
  const emailError = validateEmail(values.email)
  const passwordError = validatePassword(
    values.password,
    values.name,
    values.lastName
  )
  const confirmError = validateConfirmPassword(
    values.password,
    values.confirmPassword
  )

  if (!values.documentType) {
    errors.documentType = en ? 'Select a document type.' : 'Selecciona el tipo de documento.'
  }

  if (nameError) errors.name = nameError
  if (lastNameError) errors.lastName = lastNameError
  if (documentNumberError) errors.documentNumber = documentNumberError
  if (addressError) errors.address = addressError
  if (phoneError) errors.phone = phoneError
  if (emailError) errors.email = emailError
  if (passwordError) errors.password = passwordError
  if (confirmError) errors.confirmPassword = confirmError

  if (!values.dataTreatment) {
    errors.dataTreatment = en
      ? 'You must accept the personal data processing policy.'
      : 'Debes aceptar el tratamiento de datos personales.'
  }

  return errors
}
