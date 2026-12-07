
import { MessageCircle } from 'lucide-react'

export default function WhatsAppButton() {
  const phone = '573000000000' // Reemplazar por el número real

  return (
    <a
      href={`https://wa.me/${phone}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contactar por WhatsApp"
      className="fixed bottom-6 right-6 z-50 bg-[#7CBF9B] text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform"
    >
      <MessageCircle size={27} />
    </a>
  )
}
