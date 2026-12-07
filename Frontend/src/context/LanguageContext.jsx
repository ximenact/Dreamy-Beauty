
import { createContext, useContext, useEffect, useState } from 'react'

const LanguageContext = createContext()

const translations = {
  es: {
    home: 'Inicio',
    catalog: 'Catálogo',
    about: 'Nosotros',
    contact: 'Contacto',
    login: 'Iniciar sesión',
    myAccount: 'Mi cuenta',
    cart: 'Carrito',
    welcome: 'Bienvenido a Dreamy Beauty',
    language: 'Idioma',

    accountCreated: 'Cuenta creada correctamente.',
    registerError: 'No fue posible crear la cuenta.',
    loginError: 'Correo o contraseña incorrectos.',
    sessionExpired: 'Tu sesión ha expirado. Inicia sesión nuevamente.',
    profileUpdated: 'Tus datos se actualizaron correctamente.',
    profileError: 'No fue posible actualizar tus datos.',
    serverError: 'Ocurrió un error al comunicarse con el servidor.',
  },

  en: {
    home: 'Home',
    catalog: 'Catalog',
    about: 'About us',
    contact: 'Contact',
    login: 'Log in',
    myAccount: 'My account',
    cart: 'Shopping bag',
    welcome: 'Welcome to Dreamy Beauty',
    language: 'Language',

    accountCreated: 'Account created successfully.',
    registerError: 'Unable to create the account.',
    loginError: 'Incorrect email or password.',
    sessionExpired: 'Your session has expired. Please log in again.',
    profileUpdated: 'Your information was updated successfully.',
    profileError: 'Unable to update your information.',
    serverError: 'An error occurred while communicating with the server.',
  },
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(
    () => localStorage.getItem('dreamy-language') || 'es'
  )

  useEffect(() => {
    localStorage.setItem('dreamy-language', language)
    document.documentElement.lang = language
  }, [language])

  const changeLanguage = (newLanguage) => {
    if (newLanguage === 'es' || newLanguage === 'en') {
      setLanguage(newLanguage)
    }
  }

  const t = (key) => translations[language]?.[key] || key

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)

  if (!context) {
    throw new Error('useLanguage debe utilizarse dentro de LanguageProvider')
  }

  return context
}
