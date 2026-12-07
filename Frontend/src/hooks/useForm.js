
import { useState, useCallback } from 'react'

export function useForm(initialValues, validate) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})

  const handleChange = useCallback((event) => {
    const { name, value, type, checked } = event.target

    setValues((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))

    setErrors((previous) => ({
      ...previous,
      [name]: '',
    }))
  }, [])

  const validateForm = useCallback(() => {
    const validationErrors = validate(values)
    setErrors(validationErrors)

    return Object.keys(validationErrors).length === 0
  }, [values, validate])

  return {
    values,
    errors,
    handleChange,
    validateForm,
    setErrors,
  }
}
