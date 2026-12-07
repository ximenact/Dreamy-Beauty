
export const INFORMACION_TIENDA = {
  nombre: 'Dreamy Beauty',
  correo: 'contacto@dreamybeauty.com',
  telefono: '+57 300 000 0000',
  ubicacion: 'Medellín, Colombia',
  horario: 'Lunes a viernes, de 8:00 a. m. a 5:00 p. m.',
  costoEnvio: 10000,
  minimoEnvioGratis: 100000,
  metodosPago: ['Tarjeta de crédito o débito', 'PSE', 'Transferencia bancaria'],
}

export const RESPUESTAS = {
  saludo: {
    es: '¡Holaaa! 💗 Soy Dreamy Assistant. Estoy aquí para ayudarte con productos, servicios, compras, envíos y pedidos. ¿Qué te gustaría saber?',
    en: 'Hellooo! 💗 I am Dreamy Assistant. I can help you with products, services, purchases, shipping and orders. What would you like to know?',
  },

  envio: {
    es: `El envío cuesta $10.000 COP para compras inferiores a $100.000 COP. 🎀

¡Pero tenemos envío gratis! Si tu compra es igual o superior a $100.000 COP, no pagas envío.

¿Quieres que te ayude con algo más?`,
    en: `Shipping costs $10,000 COP for purchases below $100,000 COP. 🎀

But we offer free shipping! If your purchase is $100,000 COP or more, shipping is free.

Can I help you with anything else?`,
  },

  entrega: {
    es: 'El tiempo de entrega puede depender de la ubicación y la disponibilidad del servicio de transporte. Para confirmar el estado de una compra que ya realizaste, puedo ayudarte a consultar tus pedidos desde tu cuenta.',
    en: 'Delivery time may depend on your location and the shipping service. To check a purchase you have already made, I can help you check your orders from your account.',
  },

  pagos: {
    es: 'En Dreamy Beauty puedes pagar mediante:\n\n• Tarjeta de crédito o débito.\n• PSE.\n• Transferencia bancaria.\n\nPuedes elegir el método que prefieras durante el proceso de compra. 💗',
    en: 'At Dreamy Beauty, you can pay using:\n\n• Credit or debit card.\n• PSE.\n• Bank transfer.\n\nYou can choose your preferred method during checkout. 💗',
  },

  compra: {
    es: '¡Comprar en Dreamy Beauty es muy sencillo! 🛍️\n\n1. Visita nuestro catálogo.\n2. Selecciona los productos que quieras.\n3. Agrégalos al carrito.\n4. Inicia sesión con tu cuenta de cliente.\n5. Completa tus datos de entrega.\n6. Selecciona tu método de pago y confirma la compra.\n\nDespués podrás consultar tu pedido desde Mi cuenta.',
    en: 'Shopping at Dreamy Beauty is easy! 🛍️\n\n1. Visit our catalog.\n2. Choose the products you want.\n3. Add them to your cart.\n4. Sign in with your customer account.\n5. Complete your delivery details.\n6. Select your payment method and confirm your purchase.\n\nYou can then check your order from My account.',
  },

  horario: {
    es: `Nuestro horario de atención es ${INFORMACION_TIENDA.horario}. 💗`,
    en: `Our customer service hours are ${INFORMACION_TIENDA.horario}. 💗`,
  },

  contacto: {
    es: `Puedes comunicarte con nosotros por estos medios:\n\n📧 Correo: ${INFORMACION_TIENDA.correo}\n📱 Teléfono: ${INFORMACION_TIENDA.telefono}\n\nTambién puedes visitar nuestra página de Contacto.`,
    en: `You can contact us through these channels:\n\n📧 Email: ${INFORMACION_TIENDA.correo}\n📱 Phone: ${INFORMACION_TIENDA.telefono}\n\nYou can also visit our Contact page.`,
  },

  ubicacion: {
    es: `Nuestra ubicación de referencia es ${INFORMACION_TIENDA.ubicacion}. Puedes consultar el mapa disponible en el pie de página de nuestra tienda.`,
    en: `Our reference location is ${INFORMACION_TIENDA.ubicacion}. You can check the map in our store footer.`,
  },

  empresa: {
    es: 'Dreamy Beauty es una tienda dedicada al maquillaje, el skincare y el cuidado personal. Queremos acompañarte en tu rutina de belleza y ofrecerte una experiencia de compra agradable. 💗',
    en: 'Dreamy Beauty is a store dedicated to makeup, skincare and personal care. We want to support your beauty routine and offer you a pleasant shopping experience. 💗',
  },

  devoluciones: {
    es: 'Para solicitar ayuda con un cambio, devolución o inconveniente con un producto, comunícate con nuestro equipo mediante la sección Contacto. Allí podrán revisar tu caso y orientarte. No quiero darte condiciones que todavía no estén confirmadas.',
    en: 'To request help with an exchange, return or product issue, contact our team through the Contact section. They can review your case and guide you. I do not want to give you conditions that have not been confirmed.',
  },

  desconocido: {
    es: 'Quiero ayudarte, pero todavía no tengo información suficiente para responder esa pregunta. 💗\n\nPuedes preguntarme sobre productos, precios, stock, servicios, envíos, pagos, compras, horarios, contacto o pedidos.',
    en: 'I want to help, but I do not have enough information to answer that question yet. 💗\n\nYou can ask me about products, prices, stock, services, shipping, payments, purchases, opening hours, contact information or orders.',
  },

  aclaracion: {
    es: '¡Claro! ¿Podrías darme un poquito más de información para entender qué necesitas? 💗',
    en: 'Of course! Could you give me a little more information so I can understand what you need? 💗',
  },
}
