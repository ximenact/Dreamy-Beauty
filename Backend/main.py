
import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.database.conexion import engine, Base, SessionLocal

# Modelos
from app.models.usuario import Usuario
from app.models.pedido import Pedido, DetallePedido
from app.models.producto import Producto
from app.models.conversacion import Conversacion
from app.models.mensaje import Mensaje
from app.models.permiso_empleado import PermisoEmpleado
from app.models.servicio import Servicio, SolicitudServicio

# Rutas
from app.routes.auth import router as auth_router
from app.routes.pedido import router as pedido_router
from app.routes.productos import router as productos_router
from app.routes.usuarios import router as usuarios_router
from app.routes.conversaciones import router as conversaciones_router
from app.routes.empleados import router as empleados_router
from app.routes.servicios import router as servicios_router


app = FastAPI(
    title="Dreamy Beauty API",
    description="API REST para la tienda de maquillaje y skincare Dreamy Beauty",
    version="1.0.0"
)


# ==========================================
# CONFIGURACIÓN CORS
# ==========================================

frontend_url = os.getenv("FRONTEND_URL", "")

origenes_permitidos = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

# Permitir el dominio del frontend publicado
if frontend_url:
    origenes_adicionales = [
        origen.strip().rstrip("/")
        for origen in frontend_url.split(",")
        if origen.strip()
    ]

    origenes_permitidos.extend(origenes_adicionales)


app.add_middleware(
    CORSMiddleware,
    allow_origins=origenes_permitidos,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# CREACIÓN DE TABLAS Y SERVICIOS INICIALES
# ==========================================

@app.on_event("startup")
def crear_tablas():

    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    try:
        if db.query(Servicio).count() == 0:

            servicios_iniciales = [
                Servicio(
                    nombre="Asesoría personalizada de maquillaje",
                    descripcion=(
                        "Una sesión individual para conocer técnicas, "
                        "tonos y productos que se adapten a tus gustos."
                    ),
                    caracteristicas=(
                        "Sesión personalizada de 30 minutos\n"
                        "Recomendaciones de tonos y productos\n"
                        "Orientación sobre técnicas básicas"
                    ),
                    precio=35000,
                    duracion="30 minutos",
                    modalidad="virtual",
                    condiciones=(
                        "La sesión se agenda con anticipación "
                        "y queda sujeta a confirmación."
                    )
                ),
                Servicio(
                    nombre="Asesoría de skincare",
                    descripcion=(
                        "Orientación para organizar una rutina de cuidado "
                        "facial según tus objetivos y hábitos."
                    ),
                    caracteristicas=(
                        "Sesión virtual de 40 minutos\n"
                        "Revisión de hábitos de cuidado\n"
                        "Recomendaciones de rutina"
                    ),
                    precio=40000,
                    duracion="40 minutos",
                    modalidad="virtual",
                    condiciones=(
                        "La asesoría no reemplaza una consulta dermatológica. "
                        "Se agenda con anticipación."
                    )
                ),
                Servicio(
                    nombre="Maquillaje para ocasiones especiales",
                    descripcion=(
                        "Servicio de maquillaje para celebraciones, "
                        "eventos y momentos especiales."
                    ),
                    caracteristicas=(
                        "Servicio con cita previa\n"
                        "Preparación de piel\n"
                        "Maquillaje según la ocasión"
                    ),
                    precio=100000,
                    duracion="60 a 90 minutos",
                    modalidad="presencial",
                    condiciones=(
                        "La disponibilidad y el lugar se confirman "
                        "antes de aceptar la solicitud."
                    )
                ),
                Servicio(
                    nombre="Diseño de rutina de belleza",
                    descripcion=(
                        "Una propuesta organizada de cuidado y belleza "
                        "con pasos y recomendaciones para tu día a día."
                    ),
                    caracteristicas=(
                        "Rutina personalizada\n"
                        "Orden de aplicación de productos\n"
                        "Entrega digital"
                    ),
                    precio=30000,
                    duracion="Entrega en 3 días hábiles",
                    modalidad="digital",
                    condiciones=(
                        "El plazo comienza cuando se confirma "
                        "la información necesaria."
                    )
                )
            ]

            db.add_all(servicios_iniciales)
            db.commit()

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


# ==========================================
# REGISTRO DE RUTAS
# ==========================================

app.include_router(auth_router)
app.include_router(pedido_router)
app.include_router(productos_router)
app.include_router(usuarios_router)
app.include_router(conversaciones_router)
app.include_router(empleados_router)
app.include_router(servicios_router)


# ==========================================
# RUTA PRINCIPAL
# ==========================================

@app.get("/")
def inicio():
    return {
        "mensaje": "Bienvenido a Dreamy Beauty API",
        "estado": "Funcionando"
    }


# ==========================================
# COMPROBAR CONEXIÓN CON NEON
# ==========================================

@app.get("/health/db")
def comprobar_base_datos():

    try:
        with engine.connect() as conexion:
            conexion.execute(text("SELECT 1"))

        return {
            "mensaje": "Conexión exitosa con Neon",
            "base_datos": "Conectada"
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="No fue posible conectar con la base de datos."
        )
