
import { Link } from 'react-router-dom'
import { Mail, Phone, MapPin } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'

export default function Footer() {
  const { language } = useLanguage()
  const isEnglish = language === 'en'

  return (
    <footer className="bg-[#EAF4F8] text-[#6B5343]">

      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* MARCA */}
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#B9D9E8] bg-[#FDFBF7]">
                <span className="text-lg font-bold tracking-tighter text-[#725D4F]">
                  D<span className="text-[#85B5CD]">B</span>
                </span>
              </div>

              <div>
                <h2 className="text-xl font-bold tracking-widest">
                  DREAMY
                </h2>

                <p className="text-[10px] tracking-[0.4em] text-[#85B5CD]">
                  BEAUTY
                </p>
              </div>
            </div>

            <p className="text-sm text-[#887667] mt-5 leading-relaxed">
              {isEnglish
                ? 'Discover a new way to express your beauty. Makeup and skincare products for every version of you.'
                : 'Descubre una nueva forma de expresar tu belleza. Productos de maquillaje y skincare para cada versión de ti.'}
            </p>

            <div className="flex gap-4 mt-6">
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="hover:text-[#83B5CD] transition font-bold text-xl"
              >
                ◎
              </a>

              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="hover:text-[#83B5CD] transition font-bold text-xl"
              >
                f
              </a>
            </div>
          </div>

          {/* NAVEGACIÓN */}
          <div>
            <h3 className="font-semibold text-lg mb-5">
              {isEnglish ? 'Explore' : 'Explora'}
            </h3>

            <div className="flex flex-col gap-3 text-sm text-[#887667]">
              <Link to="/" className="hover:text-[#83B5CD]">
                {isEnglish ? 'Home' : 'Inicio'}
              </Link>

              <Link to="/nosotros" className="hover:text-[#83B5CD]">
                {isEnglish ? 'About us' : '¿Quiénes somos?'}
              </Link>

              <Link to="/contacto" className="hover:text-[#83B5CD]">
                {isEnglish ? 'Contact' : 'Contacto'}
              </Link>

              <Link to="/login" className="hover:text-[#83B5CD]">
                {isEnglish ? 'My account' : 'Mi cuenta'}
              </Link>
            </div>
          </div>

          {/* CONTACTO */}
          <div>
            <h3 className="font-semibold text-lg mb-5">
              {isEnglish ? 'Contact us' : 'Contáctanos'}
            </h3>

            <div className="flex flex-col gap-4 text-sm text-[#887667]">

              <p className="flex items-center gap-3">
                <Mail size={18} />
                <span>contacto@dreamybeauty.com</span>
              </p>

              <p className="flex items-center gap-3">
                <Phone size={18} />
                <span>+57 300 000 0000</span>
              </p>

              <p className="flex items-center gap-3">
                <MapPin size={18} />
                <span>{isEnglish ? 'Colombia' : 'Colombia'}</span>
              </p>

            </div>
          </div>

          {/* UBICACIÓN */}
          <div>
            <h3 className="font-semibold text-lg mb-5">
              {isEnglish ? 'Find us' : 'Encuéntranos'}
            </h3>

            <div className="rounded-xl overflow-hidden h-36 border border-[#D5E4E9]">
              <iframe
                title={
                  isEnglish
                    ? 'Dreamy Beauty location'
                    : 'Ubicación de Dreamy Beauty'
                }
                src="https://maps.google.com/maps?q=Medellin%2C%20Colombia&t=&z=12&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

        </div>

        {/* DERECHOS Y COPYRIGHT */}
        <div className="border-t border-[#D4E3E8] mt-12 pt-7 text-center">

          <p className="text-xs text-[#927F70]">
            © {new Date().getFullYear()} Dreamy Beauty.{' '}
            {isEnglish
              ? 'All rights reserved.'
              : 'Todos los derechos reservados.'}
          </p>

          <p className="text-xs text-[#A18F81] mt-2">
            {isEnglish
              ? 'Brand and content property of Dreamy Beauty.'
              : 'Marca y contenido pertenecientes a Dreamy Beauty.'}
          </p>

        </div>

      </div>
    </footer>
  )
}
