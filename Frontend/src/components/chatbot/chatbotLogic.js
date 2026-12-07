
import { INFORMACION_TIENDA, RESPUESTAS } from './chatbotKnowledge'

export const normalizarTexto = (texto = '') =>
  String(texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[¿?¡!.,;:()[\]{}"'`]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const INTENCIONES = {
  saludo: [
    'hola',
    'holaa',
    'holi',
    'buenas',
    'buenos dias',
    'buenas tardes',
    'buenas noches',
    'hey',
    'hello',
    'hi',
  ],

  envio: [
    'envio',
    'envios',
    'domicilio',
    'domicilios',
    'costo de envio',
    'cuanto cuesta el envio',
    'que vale el envio',
    'cuanto vale el envio',
    'cuanto cobran por el envio',
    'cuanto cobran por el domicilio',
    'valor del domicilio',
    'precio del domicilio',
    'cobran por traerlo',
    'costo de entrega',
    'envio gratis',
    'domicilio gratis',
    'entrega gratis',
    'a partir de cuanto es gratis',
    'desde cuanto es gratis',
    'envio gratuito',
  ],

  entrega: [
    'cuando llega',
    'cuando entregan',
    'tiempo de entrega',
    'cuanto tarda',
    'cuanto demora',
    'cuanto se demora',
    'cuanto tarda en llegar',
    'fecha de entrega',
    'demora del envio',
    'tiempo de envio',
    'cuando recibo mi compra',
  ],

  pagos: [
    'metodos de pago',
    'formas de pago',
    'como puedo pagar',
    'como pago',
    'medios de pago',
    'aceptan tarjeta',
    'puedo pagar con tarjeta',
    'aceptan pse',
    'pago por pse',
    'transferencia',
    'pago contra entrega',
    'pagar cuando llegue',
    'puedo pagar en efectivo',
  ],

  compra: [
    'como comprar',
    'como hago una compra',
    'como realizo una compra',
    'como puedo comprar',
    'proceso de compra',
    'como hago un pedido',
    'como pedir',
    'como agrego al carrito',
    'como finalizo mi compra',
    'como confirmar pedido',
  ],

  horario: [
    'horario',
    'horarios',
    'hora de atencion',
    'cuando atienden',
    'cuando abren',
    'a que hora abren',
    'a que hora cierran',
    'estan abiertos',
    'dias de atencion',
  ],

  contacto: [
    'contacto',
    'correo',
    'email',
    'telefono',
    'numero de contacto',
    'whatsapp',
    'como me comunico',
    'como los contacto',
    'como puedo comunicarme',
  ],

  ubicacion: [
    'ubicacion',
    'direccion',
    'donde estan',
    'donde quedan',
    'donde se encuentran',
    'donde esta la tienda',
    'en que ciudad estan',
    'ciudad',
  ],

  empresa: [
    'quienes son',
    'que es dreamy beauty',
    'sobre la empresa',
    'informacion de la empresa',
    'que hacen',
    'a que se dedican',
    'que venden',
  ],

  devoluciones: [
    'devolucion',
    'devolver producto',
    'quiero devolver',
    'cambio de producto',
    'cambiar producto',
    'producto defectuoso',
    'producto danado',
    'llego danado',
    'llego mal',
    'reembolso',
    'me devolvieron el dinero',
  ],

  productos: [
    'producto',
    'productos',
    'catalogo',
    'maquillaje',
    'skincare',
    'cosmeticos',
    'crema',
    'serum',
    'labial',
    'labios',
    'rubor',
    'base',
    'rimel',
    'pestanas',
    'protector solar',
    'limpiador facial',
    'disponible',
    'disponibilidad',
    'tienen',
    'hay existencia',
    'hay unidades',
    'stock',
  ],

  servicios: [
    'servicio',
    'servicios',
    'asesoria',
    'asesoria de belleza',
    'tratamiento',
    'solicitar servicio',
    'reservar servicio',
    'agendar servicio',
    'que servicios ofrecen',
  ],

  pedidos: [
    'pedido',
    'pedidos',
    'orden',
    'ordenes',
    'mis compras',
    'mi compra',
    'estado del pedido',
    'estado de mi pedido',
    'seguimiento',
    'rastrear pedido',
    'consultar pedido',
    'consultar mis pedidos',
    'donde esta mi pedido',
  ],

  ayuda: [
    'ayuda',
    'que puedes hacer',
    'que sabes hacer',
    'opciones',
    'necesito ayuda',
  ],
}

const FRASES_CORTAS = [
  'y cuanto cuesta',
  'y cuanto vale',
  'y el precio',
  'y cuanto',
  'cuanto cuesta',
  'cuanto vale',
  'y como funciona',
  'y como es',
  'y eso como',
  'y cuando llega',
  'y donde',
  'y cuales',
]

const contieneFrase = (texto, frase) => {
  const textoNormalizado = normalizarTexto(texto)
  const fraseNormalizada = normalizarTexto(frase)

  return (
    textoNormalizado === fraseNormalizada ||
    textoNormalizado.includes(fraseNormalizada)
  )
}

function detectarPorPalabras(texto, catalogos) {
  const palabras = texto.split(' ').filter((palabra) => palabra.length > 3)

  let mejorIntencion = null
  let mejorPuntaje = 0

  Object.entries(catalogos).forEach(([intencion, frases]) => {
    let puntaje = 0

    frases.forEach((frase) => {
      if (contieneFrase(texto, frase)) {
        puntaje += frase.includes(' ') ? 3 : 2
      }
    })

    if (intencion === 'productos') {
      const coincidencias = palabras.filter((palabra) =>
        ['producto', 'productos', 'catalogo', 'maquillaje', 'skincare'].includes(palabra)
      )

      puntaje += coincidencias.length
    }

    if (puntaje > mejorPuntaje) {
      mejorPuntaje = puntaje
      mejorIntencion = intencion
    }
  })

  return mejorIntencion
}

function buscarProducto(texto, productos = []) {
  const consulta = normalizarTexto(texto)

  const palabras = consulta
    .split(' ')
    .filter((palabra) => palabra.length >= 3)
    .filter((palabra) =>
      ![
        'quiero',
        'tienen',
        'tiene',
        'producto',
        'productos',
        'precio',
        'cuesta',
        'cuanto',
        'vale',
        'catalogo',
        'disponible',
        'disponibilidad',
        'buscar',
        'busco',
        'hay',
        'para',
        'sobre',
        'informacion',
        'dime',
        'muestrame',
      ].includes(palabra)
    )

  if (!palabras.length) return []

  return productos.filter((producto) => {
    const nombre = normalizarTexto(producto.nombre)
    const categoria = normalizarTexto(producto.categoria)
    const descripcion = normalizarTexto(producto.descripcion || '')

    return palabras.some(
      (palabra) =>
        nombre.includes(palabra) ||
        categoria.includes(palabra) ||
        descripcion.includes(palabra)
    )
  })
}

function buscarServicio(texto, servicios = []) {
  const consulta = normalizarTexto(texto)

  const palabras = consulta
    .split(' ')
    .filter((palabra) => palabra.length >= 4)
    .filter((palabra) =>
      ![
        'servicio',
        'servicios',
        'precio',
        'cuesta',
        'cuanto',
        'vale',
        'quiero',
        'tienen',
        'ofrecen',
        'informacion',
        'sobre',
      ].includes(palabra)
    )

  if (!palabras.length) return []

  return servicios.filter((servicio) => {
    const contenido = normalizarTexto(
      `${servicio.nombre} ${servicio.descripcion || ''} ${servicio.caracteristicas || ''}`
    )

    return palabras.some((palabra) => contenido.includes(palabra))
  })
}

function formatoPrecio(precio, idioma) {
  return new Intl.NumberFormat(idioma === 'en' ? 'en-US' : 'es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(Number(precio) || 0)
}

function responderProductos(texto, productos, idioma) {
  const coincidencias = buscarProducto(texto, productos)

  if (coincidencias.length === 0) {
    if (!productos.length) {
      return idioma === 'en'
        ? 'I could not load the product catalog right now. Please visit our Catalog page.'
        : 'No pude consultar el catálogo en este momento. Puedes visitar la sección Catálogo para ver los productos disponibles.'
    }

    return idioma === 'en'
      ? 'I could not find a product matching your description. Try entering its name or category.'
      : 'No encontré un producto que coincida con tu descripción. Intenta escribir su nombre o categoría. 💗'
  }

  const lista = coincidencias.slice(0, 5).map((producto) => {
    const disponible = Number(producto.stock) > 0

    return `• ${producto.nombre}
  ${formatoPrecio(producto.precio, idioma)}
  ${idioma === 'en' ? 'Category' : 'Categoría'}: ${producto.categoria}
  ${disponible
    ? idioma === 'en'
      ? `Available units: ${producto.stock}`
      : `Unidades disponibles: ${producto.stock}`
    : idioma === 'en'
      ? 'Currently out of stock'
      : 'Actualmente agotado'
  }`
  })

  return idioma === 'en'
    ? `Here is what I found:\n\n${lista.join('\n\n')}\n\nYou can see more details in our Catalog.`
    : `¡Encontré esto para ti! 💗\n\n${lista.join('\n\n')}\n\nPuedes consultar más detalles en nuestro Catálogo.`
}

function responderServicios(texto, servicios, idioma) {
  const coincidencias = buscarServicio(texto, servicios)

  const lista = (coincidencias.length ? coincidencias : servicios)
    .filter((servicio) => servicio.activo !== false)
    .slice(0, 5)

  if (!lista.length) {
    return idioma === 'en'
      ? 'There are no services available to display right now. Please check our Services section.'
      : 'En este momento no tengo servicios disponibles para mostrarte. Puedes consultar nuestra sección Servicios.'
  }

  return idioma === 'en'
    ? `These are the services I found:\n\n${lista.map((servicio) =>
        `• ${servicio.nombre}\n  ${formatoPrecio(servicio.precio, idioma)}\n  ${servicio.descripcion || ''}\n  ${servicio.duracion ? `Duration: ${servicio.duracion}` : ''}`
      ).join('\n\n')}\n\nYou can visit the Services section for more information.`
    : `Estos son los servicios que encontré:\n\n${lista.map((servicio) =>
        `• ${servicio.nombre}\n  ${formatoPrecio(servicio.precio, idioma)}\n  ${servicio.descripcion || ''}\n  ${servicio.duracion ? `Duración: ${servicio.duracion}` : ''}`
      ).join('\n\n')}\n\nPuedes visitar la sección Servicios para conocer más detalles.`
}

function esPreguntaDeSeguimiento(texto) {
  return FRASES_CORTAS.some((frase) => contieneFrase(texto, frase))
}

export function detectarIntencion(texto, contextoAnterior = null) {
  const consulta = normalizarTexto(texto)

  if (!consulta) return null

  const intencion = detectarPorPalabras(consulta, INTENCIONES)

  if (intencion) return intencion

  if (
    esPreguntaDeSeguimiento(consulta) &&
    ['envio', 'entrega', 'productos', 'servicios', 'pagos', 'compra'].includes(contextoAnterior)
  ) {
    return contextoAnterior
  }

  return null
}

export function generarRespuesta({
  texto,
  idioma = 'es',
  productos = [],
  servicios = [],
  contextoAnterior = null,
}) {
  const consulta = normalizarTexto(texto)

  const intencion = detectarIntencion(texto, contextoAnterior)

  if (!intencion) {
    return {
      intencion: null,
      respuesta: RESPUESTAS.desconocido[idioma] || RESPUESTAS.desconocido.es,
    }
  }

  if (intencion === 'productos') {
    return {
      intencion,
      respuesta: responderProductos(texto, productos, idioma),
    }
  }

  if (intencion === 'servicios') {
    return {
      intencion,
      respuesta: responderServicios(texto, servicios, idioma),
    }
  }

  if (intencion === 'pedidos') {
    return {
      intencion,
      respuesta: idioma === 'en'
        ? 'I can help you check your orders. Please make sure you are signed in with your customer account.'
        : 'Puedo ayudarte a consultar tus pedidos. Asegúrate de haber iniciado sesión con tu cuenta de cliente.',
    }
  }

  if (intencion === 'ayuda') {
    return {
      intencion,
      respuesta: idioma === 'en'
        ? 'I can help you with products, prices, stock, services, shipping, payments, purchases, opening hours, contact information, location and orders.'
        : 'Puedo ayudarte con productos, precios, stock, servicios, envíos, pagos, compras, horarios, contacto, ubicación y pedidos. 💗',
    }
  }

  if (intencion === 'saludo') {
    return { intencion, respuesta: RESPUESTAS.saludo[idioma] }
  }

  if (intencion === 'envio') {
    return { intencion, respuesta: RESPUESTAS.envio[idioma] }
  }

  if (intencion === 'entrega') {
    return { intencion, respuesta: RESPUESTAS.entrega[idioma] }
  }

  if (intencion === 'pagos') {
    return { intencion, respuesta: RESPUESTAS.pagos[idioma] }
  }

  if (intencion === 'compra') {
    return { intencion, respuesta: RESPUESTAS.compra[idioma] }
  }

  if (intencion === 'horario') {
    return { intencion, respuesta: RESPUESTAS.horario[idioma] }
  }

  if (intencion === 'contacto') {
    return { intencion, respuesta: RESPUESTAS.contacto[idioma] }
  }

  if (intencion === 'ubicacion') {
    return { intencion, respuesta: RESPUESTAS.ubicacion[idioma] }
  }

  if (intencion === 'empresa') {
    return { intencion, respuesta: RESPUESTAS.empresa[idioma] }
  }

  if (intencion === 'devoluciones') {
    return { intencion, respuesta: RESPUESTAS.devoluciones[idioma] }
  }

  return {
    intencion,
    respuesta: RESPUESTAS.desconocido[idioma] || RESPUESTAS.desconocido.es,
  }
}

export function obtenerDatosEnvio() {
  return {
    costo: INFORMACION_TIENDA.costoEnvio,
    minimoGratis: INFORMACION_TIENDA.minimoEnvioGratis,
  }
}
