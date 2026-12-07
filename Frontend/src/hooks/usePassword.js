
import { useState, useCallback } from 'react'

export function usePassword() {
  const [showPassword, setShowPassword] = useState(false)

  const togglePassword = useCallback(() => {
    setShowPassword((previous) => !previous)
  }, [])

  return {
    showPassword,
    togglePassword,
  }
}
