
import { useState, useCallback } from 'react'

export function useLogin(login, navigate, language) {
  const [loading, setLoading] = useState(false)
  const [serverMessage, setServerMessage] = useState('')

  const handleLogin = useCallback(async (values) => {
    setServerMessage('')
    setLoading(true)

    try {
      const result = await login(
        values.email,
        values.password,
        values.rememberMe
      )

      if (!result.success) {
        setServerMessage(result.message)
        return false
      }

      if (result.user?.role === 'administrador') {
        navigate('/admin', { replace: true })
      } else if (result.user?.role === 'empleado') {
        navigate('/empleado', { replace: true })
      } else {
        navigate('/mi-cuenta', { replace: true })
      }

      return true
    } catch (error) {
      setServerMessage(
        language === 'en'
          ? 'An error occurred while logging in. Please try again.'
          : 'Ocurrió un error al iniciar sesión. Inténtalo nuevamente.'
      )

      return false
    } finally {
      setLoading(false)
    }
  }, [login, navigate, language])

  return {
    loading,
    serverMessage,
    setServerMessage,
    handleLogin,
  }
}
