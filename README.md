# DREAMY BEAUTY 💗

**Tienda virtual de maquillaje y cuidado de la piel**

## 1. Descripción general

Dreamy Beauty es una aplicación web de comercio electrónico enfocada en la venta de productos de maquillaje y cuidado de la piel (skincare).

El proyecto busca ofrecer a los usuarios una experiencia de compra sencilla y organizada, permitiéndoles explorar productos, consultar servicios de belleza, gestionar su carrito y realizar pedidos desde una plataforma digital.

La aplicación también cuenta con módulos administrativos y de empleados para gestionar los procesos internos de la tienda, además de herramientas de atención al cliente y un asistente virtual.

## 2. Tecnologías utilizadas

**Frontend**
- React.
- Vite.
- JavaScript.
- Tailwind CSS.
- React Router DOM.
- Lucide React.

**Backend**
- Python.
- FastAPI.
- SQLAlchemy.
- Pydantic.
- Uvicorn.

**Base de datos**
- PostgreSQL.
- Neon Database.

**Control de versiones y despliegue**
- Git.
- GitHub.
- Render.

## 3. Estructura del proyecto

El proyecto está organizado en dos módulos principales: Frontend y Backend, separados para facilitar el mantenimiento, la organización y el desarrollo de la aplicación.

```text
DREAMY-BEAUTY/
│
├── Backend/
│   ├── app/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── schemas/
│   │   └── services/
│   │
│   ├── main.py
│   └── requirements.txt
│
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   │
│   ├── index.html
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```

### 3.1. Estructura del Backend

El Backend está desarrollado con FastAPI y utiliza una arquitectura organizada por responsabilidades.

- **core:** contiene configuraciones centrales, seguridad y permisos.
- **database:** administra la conexión con la base de datos.
- **models:** define los modelos que representan las entidades de la base de datos.
- **repositories:** gestiona las operaciones de acceso y consulta de datos.
- **routes:** contiene las rutas y endpoints de la API.
- **schemas:** define los esquemas para la validación y transferencia de información.
- **services:** contiene la lógica de negocio de la aplicación.
- **main.py:** archivo principal encargado de configurar la aplicación, registrar las rutas y habilitar los servicios necesarios.

### 3.2. Estructura del Frontend

El Frontend está desarrollado con React y utiliza una organización basada en componentes y módulos reutilizables.

- **public:** almacena recursos públicos de la aplicación.
- **assets:** contiene imágenes y recursos gráficos.
- **components:** reúne los componentes reutilizables de la interfaz.
- **context:** administra los estados globales de la aplicación.
- **hooks:** contiene hooks personalizados.
- **pages:** almacena las páginas y vistas principales.
- **services:** gestiona la comunicación con el Backend.
- **utils:** contiene funciones auxiliares.
- **App.jsx:** organiza las rutas y la estructura principal de navegación.
- **main.jsx:** punto de entrada de la aplicación React.

## 4. Funcionalidades principales

### 4.1. Módulo público
- Página de inicio.
- Información sobre la empresa.
- Catálogo de productos.
- Búsqueda y filtrado de productos.
- Consulta de servicios de belleza.
- Página de contacto.
- Cambio de idioma español e inglés.

### 4.2. Módulo de clientes
- Registro e inicio de sesión.
- Recuperación y restablecimiento de contraseña.
- Gestión del perfil.
- Carrito de compras.
- Proceso de compra con simulación de pago.
- Consulta del historial de pedidos.
- Seguimiento del estado de los pedidos.
- Atención al cliente mediante conversaciones.

### 4.3. Módulo de administración
- Panel principal con estadísticas.
- Gestión de productos.
- Gestión de pedidos.
- Administración de usuarios.
- Creación y actualización de cuentas.
- Asignación de roles.
- Administración de permisos.
- Activación y desactivación de usuarios.

### 4.4. Módulo de empleados
- Panel de gestión de pedidos.
- Consulta de información de pedidos.
- Atención de conversaciones con clientes.
- Acceso a funcionalidades según los permisos asignados.

### 4.5. Módulo de servicios
- Presentación de los servicios ofrecidos por la empresa.
- Consulta de descripciones, características y precios.
- Solicitud de servicios de belleza.
- Consulta de solicitudes realizadas.

### 4.6. Asistente virtual
La aplicación incorpora un chatbot disponible mediante un botón flotante en las diferentes páginas del sitio web.

Este asistente utiliza lógica de programación propia para responder preguntas frecuentes sobre productos, servicios, compras, envíos y otros temas relacionados con la tienda.

## 5. Arquitectura y comunicación

Dreamy Beauty utiliza una arquitectura cliente-servidor, en la que el Frontend y el Backend funcionan como módulos independientes.

El Frontend, desarrollado con React, se encarga de la interfaz gráfica y la interacción con los usuarios. El Backend, desarrollado con FastAPI, procesa las solicitudes, ejecuta la lógica de negocio y administra la información almacenada en PostgreSQL.

La comunicación entre ambos módulos se realiza mediante una API REST, utilizando solicitudes HTTP y respuestas en formato JSON.

SQLAlchemy permite la interacción entre el Backend y la base de datos PostgreSQL alojada en Neon.

## 6. Seguridad y control de acceso

La aplicación incorpora mecanismos para proteger la información y controlar el acceso a las funcionalidades:

- Autenticación mediante tokens JWT.
- Protección de contraseñas mediante hashing.
- Validación de información mediante esquemas Pydantic.
- Control de acceso basado en roles y permisos.
- Configuración CORS para la comunicación entre Frontend y Backend.
- Manejo de configuraciones privadas mediante variables de entorno.

## 7. Despliegue

La aplicación se encuentra desplegada utilizando **Render** como plataforma de alojamiento y **Neon** para la base de datos PostgreSQL.

- **Frontend:** https://dreamy-beauty-web.onrender.com
- **Backend:** https://dreamy-beauty.onrender.com
- **Repositorio GitHub:** https://github.com/ximenact/Dreamy-Beauty

---

**Dreamy Beauty** integra herramientas y tecnologías de desarrollo web para ofrecer una plataforma de comercio electrónico enfocada en maquillaje y cuidado personal, con módulos de gestión, administración y atención al cliente.
