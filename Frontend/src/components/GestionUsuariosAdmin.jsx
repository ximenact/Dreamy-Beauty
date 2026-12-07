
import { useCallback, useEffect, useState } from 'react'
import {
  UserPlus,
  ShieldCheck,
  ShieldOff,
  RefreshCw,
  Save,
  Users,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const FORMULARIO_INICIAL = {
  nombre: '',
  apellido: '',
  tipo_documento: 'CC',
  numero_documento: '',
  direccion: '',
  telefono: '',
  correo: '',
  password: '',
  rol: 'empleado',
}

export default function GestionUsuariosAdmin() {
  const { token } = useAuth()

  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL)
  const [usuarios, setUsuarios] = useState([])
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState('')
  const [permisos, setPermisos] = useState([])
  const [permisosDenegados, setPermisosDenegados] = useState([])
  const [cargando, setCargando] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

  const peticion = useCallback(async (ruta, opciones = {}) => {
    const respuesta = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...opciones.headers,
      },
    })

    const datos = await respuesta.json().catch(() => ({}))

    if (!respuesta.ok) {
      throw new Error(datos.detail || 'Ocurrió un error en la solicitud')
    }

    return datos
  }, [token])

  const cargarUsuarios = useCallback(async (mostrarCarga = true) => {
    try {
      if (mostrarCarga) setCargando(true)

      const datos = await peticion('/usuarios/')
      setUsuarios(Array.isArray(datos) ? datos : [])
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      if (mostrarCarga) setCargando(false)
    }
  }, [peticion])

  useEffect(() => {
    if (!token) return

    let activo = true

    const cargarInicial = async () => {
      try {
        const datos = await peticion('/usuarios/')

        if (activo) {
          setUsuarios(Array.isArray(datos) ? datos : [])
        }
      } catch (err) {
        if (activo) setError(err.message)
      }
    }

    cargarInicial()

    return () => {
      activo = false
    }
  }, [token, peticion])

  const cambiarCampo = (e) => {
    const { name, value } = e.target
    setFormulario((actual) => ({ ...actual, [name]: value }))
  }

  const crearUsuario = async (e) => {
    e.preventDefault()
    setError('')
    setMensaje('')

    try {
      await peticion('/admin/usuarios/', {
        method: 'POST',
        body: JSON.stringify(formulario),
      })

      setMensaje('Usuario creado correctamente.')
      setFormulario({ ...FORMULARIO_INICIAL })
      await cargarUsuarios(false)
    } catch (err) {
      setError(err.message)
    }
  }

  const seleccionarUsuario = async (id) => {
    setUsuarioSeleccionado(String(id))
    setError('')
    setMensaje('')
    setPermisos([])
    setPermisosDenegados([])

    if (!id) return

    try {
      const datos = await peticion(`/admin/usuarios/${id}/permisos`)
      setPermisos(datos.permisos || [])
      setPermisosDenegados(
        (datos.permisos || [])
          .filter((permiso) => !permiso.habilitado)
          .map((permiso) => permiso.clave)
      )
    } catch (err) {
      setError(err.message)
    }
  }

  const cambiarPermiso = (clave, habilitado) => {
    setPermisosDenegados((actuales) =>
      habilitado
        ? actuales.filter((permiso) => permiso !== clave)
        : [...actuales, clave]
    )
  }

  const guardarPermisos = async () => {
    if (!usuarioSeleccionado) return

    setGuardando(true)
    setError('')
    setMensaje('')

    try {
      const datos = await peticion(
        `/admin/usuarios/${usuarioSeleccionado}/permisos`,
        {
          method: 'PUT',
          body: JSON.stringify({
            permisos_denegados: permisosDenegados,
          }),
        }
      )

      setPermisos(datos.permisos || [])
      setMensaje('Permisos actualizados correctamente.')
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  const empleados = usuarios.filter(
    (usuario) => usuario.rol === 'empleado'
  )

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
            <UserPlus size={22} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-800">
              Crear usuario
            </h2>
            <p className="text-sm text-gray-500">
              Registra usuarios y asigna su rol desde el panel administrativo.
            </p>
          </div>
        </div>

        <form onSubmit={crearUsuario} className="grid gap-4 md:grid-cols-2">
          {[
            ['nombre', 'Nombre'],
            ['apellido', 'Apellido'],
            ['numero_documento', 'Número de documento'],
            ['direccion', 'Dirección'],
            ['telefono', 'Teléfono'],
            ['correo', 'Correo electrónico'],
          ].map(([name, label]) => (
            <label
              key={name}
              className="space-y-1 text-sm font-medium text-gray-700"
            >
              {label}
              <input
                name={name}
                value={formulario[name]}
                onChange={cambiarCampo}
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </label>
          ))}

          <label className="space-y-1 text-sm font-medium text-gray-700">
            Tipo de documento
            <select
              name="tipo_documento"
              value={formulario.tipo_documento}
              onChange={cambiarCampo}
              className="w-full rounded-xl border border-gray-300 px-4 py-3"
            >
              <option value="CC">Cédula de ciudadanía</option>
              <option value="CE">Cédula de extranjería</option>
              <option value="TI">Tarjeta de identidad</option>
              <option value="PASAPORTE">Pasaporte</option>
            </select>
          </label>

          <label className="space-y-1 text-sm font-medium text-gray-700">
            Contraseña
            <input
              type="password"
              name="password"
              value={formulario.password}
              onChange={cambiarCampo}
              minLength={8}
              maxLength={32}
              required
              className="w-full rounded-xl border border-gray-300 px-4 py-3"
            />
          </label>

          <label className="space-y-1 text-sm font-medium text-gray-700">
            Rol
            <select
              name="rol"
              value={formulario.rol}
              onChange={cambiarCampo}
              className="w-full rounded-xl border border-gray-300 px-4 py-3"
            >
              <option value="empleado">Empleado</option>
              <option value="cliente">Cliente</option>
              <option value="administrador">Administrador</option>
            </select>
          </label>

          <div className="flex items-end">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
            >
              <UserPlus size={18} />
              Crear usuario
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
            <ShieldCheck size={22} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-800">
              Permisos de empleados
            </h2>
            <p className="text-sm text-gray-500">
              Activa o restringe permisos individualmente para cada empleado.
            </p>
          </div>
        </div>

        <label className="mb-5 block space-y-2 text-sm font-medium text-gray-700">
          Seleccionar empleado
          <select
            value={usuarioSeleccionado}
            onChange={(e) => seleccionarUsuario(e.target.value)}
            className="w-full rounded-xl border border-gray-300 px-4 py-3"
          >
            <option value="">Selecciona un empleado</option>

            {empleados.map((usuario) => (
              <option key={usuario.id} value={usuario.id}>
                {usuario.nombre} {usuario.apellido} — {usuario.correo}
              </option>
            ))}
          </select>
        </label>

        {usuarioSeleccionado && permisos.length > 0 && (
          <div className="space-y-3">
            {permisos.map((permiso) => {
              const habilitado = !permisosDenegados.includes(permiso.clave)

              return (
                <div
                  key={permiso.clave}
                  className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 p-4"
                >
                  <div>
                    <p className="font-semibold text-gray-800">
                      {permiso.nombre}
                    </p>
                    <p className="text-xs text-gray-500">
                      {habilitado
                        ? 'Este permiso está habilitado'
                        : 'Este permiso está restringido'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => cambiarPermiso(permiso.clave, !habilitado)}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${
                      habilitado
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {habilitado
                      ? <ShieldCheck size={17} />
                      : <ShieldOff size={17} />}
                    {habilitado ? 'Habilitado' : 'Restringido'}
                  </button>
                </div>
              )
            })}

            <button
              type="button"
              onClick={guardarPermisos}
              disabled={guardando}
              className="flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 font-semibold text-white hover:bg-purple-700 disabled:opacity-60"
            >
              <Save size={18} />
              {guardando ? 'Guardando...' : 'Guardar permisos'}
            </button>
          </div>
        )}

        {!usuarioSeleccionado && (
          <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
            Selecciona un empleado para administrar sus permisos.
          </p>
        )}

        {usuarioSeleccionado && permisos.length === 0 && (
          <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
            No hay permisos para mostrar o todavía se están cargando.
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users className="text-blue-600" />
            <div>
              <h3 className="font-bold text-gray-800">
                Usuarios registrados
              </h3>
              <p className="text-sm text-gray-500">
                {usuarios.length} usuarios · {empleados.length} empleados
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => cargarUsuarios()}
            disabled={cargando}
            className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50"
            title="Actualizar"
          >
            <RefreshCw
              size={18}
              className={cargando ? 'animate-spin' : ''}
            />
          </button>
        </div>
      </section>

      {mensaje && (
        <p className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
          {mensaje}
        </p>
      )}

      {error && (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
