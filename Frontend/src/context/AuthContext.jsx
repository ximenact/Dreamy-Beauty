
import { createContext, useContext, useEffect, useState } from 'react'

import {
  registrarUsuario,
  iniciarSesion,
  obtenerPerfil,
  actualizarPerfil,
} from '../services/api'

import { useLanguage } from './LanguageContext'

export const AuthContext = createContext()

export function useAuth() {
  return useContext(AuthContext)
}

function convertirUsuario(datos) {
  return {
    id: datos.id,
    name: datos.nombre,
    lastName: datos.apellido,
    documentType: datos.tipo_documento,
    documentNumber: datos.numero_documento,
    address: datos.direccion,
    phone: datos.telefono,
    email: datos.correo,
    role: datos.rol,
    active: datos.activo,
  }
}

function obtenerTokenGuardado() {
  return (
    localStorage.getItem('dreamy-beauty-token') ||
    sessionStorage.getItem('dreamy-beauty-token')
  )
}

function obtenerUsuarioGuardado() {
  try {
    const guardado = localStorage.getItem('dreamy-beauty-user')
    return guardado ? JSON.parse(guardado) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const { t } = useLanguage()

  const [user, setUser] = useState(obtenerUsuarioGuardado)
  const [token, setToken] = useState(obtenerTokenGuardado)
  const [loadingAuth, setLoadingAuth] = useState(
    Boolean(obtenerTokenGuardado())
  )

  useEffect(() => {
    const verificarSesion = async () => {
      const tokenActual = obtenerTokenGuardado()

      if (!tokenActual) {
        setLoadingAuth(false)
        return
      }

      try {
        const perfil = await obtenerPerfil(tokenActual)
        const usuario = convertirUsuario(perfil)

        setUser(usuario)
        setToken(tokenActual)

        localStorage.setItem(
          'dreamy-beauty-user',
          JSON.stringify(usuario)
        )
      } catch {
        localStorage.removeItem('dreamy-beauty-token')
        sessionStorage.removeItem('dreamy-beauty-token')
        localStorage.removeItem('dreamy-beauty-user')

        setUser(null)
        setToken(null)
      } finally {
        setLoadingAuth(false)
      }
    }

    verificarSesion()
  }, [])

  const register = async (userData) => {
    try {
      await registrarUsuario({
        nombre: userData.name.trim(),
        apellido: userData.lastName.trim(),
        tipo_documento: userData.documentType,
        numero_documento: userData.documentNumber.trim(),
        direccion: userData.address.trim(),
        telefono: userData.phone.trim(),
        correo: userData.email.trim().toLowerCase(),
        password: userData.password,
      })

      return {
        success: true,
        message: t('accountCreated'),
      }
    } catch (error) {
      return {
        success: false,
        message: error.message || t('registerError'),
      }
    }
  }

  const login = async (email, password, rememberMe = false) => {
    try {
      const respuesta = await iniciarSesion({
        correo: email.trim().toLowerCase(),
        password,
      })

      const nuevoToken = respuesta.access_token
      const usuario = convertirUsuario(respuesta.usuario)

      localStorage.removeItem('dreamy-beauty-token')
      sessionStorage.removeItem('dreamy-beauty-token')

      if (rememberMe) {
        localStorage.setItem('dreamy-beauty-token', nuevoToken)
      } else {
        sessionStorage.setItem('dreamy-beauty-token', nuevoToken)
      }

      localStorage.setItem(
        'dreamy-beauty-user',
        JSON.stringify(usuario)
      )

      setToken(nuevoToken)
      setUser(usuario)

      return {
        success: true,
        user: usuario,
      }
    } catch (error) {
      return {
        success: false,
        message: error.message || t('loginError'),
      }
    }
  }

  const updateProfile = async (userData) => {
    try {
      if (!token) {
        throw new Error(t('sessionExpired'))
      }

      const respuesta = await actualizarPerfil(token, {
        nombre: userData.name.trim(),
        apellido: userData.lastName.trim(),
        tipo_documento: userData.documentType,
        numero_documento: userData.documentNumber.trim(),
        direccion: userData.address.trim(),
        telefono: userData.phone.trim(),
        correo: userData.email.trim().toLowerCase(),
      })

      const usuarioActualizado = convertirUsuario(respuesta)

      setUser(usuarioActualizado)

      localStorage.setItem(
        'dreamy-beauty-user',
        JSON.stringify(usuarioActualizado)
      )

      return {
        success: true,
        message: t('profileUpdated'),
      }
    } catch (error) {
      return {
        success: false,
        message: error.message || t('profileError'),
      }
    }
  }

  const logout = () => {
    localStorage.removeItem('dreamy-beauty-token')
    sessionStorage.removeItem('dreamy-beauty-token')
    localStorage.removeItem('dreamy-beauty-user')

    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        register,
        login,
        logout,
        updateProfile,
        loadingAuth,
        isAuthenticated: Boolean(token && user),
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
