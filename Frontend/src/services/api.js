
const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

async function solicitar(endpoint, opciones = {}) {
  const respuesta = await fetch(`${API_URL}${endpoint}`, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      ...opciones.headers,
    },
  })

  const datos = await respuesta.json().catch(() => ({}))

  if (!respuesta.ok) {
    throw new Error(
      datos.detail || 'Ocurrió un error al comunicarse con el servidor.'
    )
  }

  return datos
}

// AUTENTICACIÓN

export function registrarUsuario(datos) {
  return solicitar('/auth/registro', {
    method: 'POST',
    body: JSON.stringify(datos),
  })
}

export function iniciarSesion(datos) {
  return solicitar('/auth/login', {
    method: 'POST',
    body: JSON.stringify(datos),
  })
}

export function obtenerPerfil(token) {
  return solicitar('/auth/perfil', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export function actualizarPerfil(token, datos) {
  return solicitar('/auth/perfil', {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(datos),
  })
}

// RECUPERACIÓN DE CONTRASEÑA

export function solicitarRecuperacion(correo) {
  return solicitar('/auth/recuperar-contrasena', {
    method: 'POST',
    body: JSON.stringify({ correo }),
  })
}

export function restablecerContrasena(token, nueva_password) {
  return solicitar('/auth/restablecer-contrasena', {
    method: 'POST',
    body: JSON.stringify({ token, nueva_password }),
  })
}

// MENSAJERÍA

export function crearConversacion(token) {
  return solicitar('/conversaciones/', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export function obtenerMisConversaciones(token) {
  return solicitar('/conversaciones/mias', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export function obtenerConversacionesEmpleado(token) {
  return solicitar('/conversaciones/', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export function obtenerConversacion(token, conversacionId) {
  return solicitar(`/conversaciones/${conversacionId}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export function enviarMensaje(token, conversacionId, contenido) {
  return solicitar(`/conversaciones/${conversacionId}/mensajes`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ contenido }),
  })
}
