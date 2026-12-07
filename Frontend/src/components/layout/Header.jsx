
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ShoppingBag,
  User,
  Menu,
  X,
  Languages,
} from 'lucide-react'

import { useCart } from '../../context/useCart'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'

export default function Header() {
  const { totalItems } = useCart()
  const { user, isAuthenticated } = useAuth()
  const { language, changeLanguage } = useLanguage()

  const [menuOpen, setMenuOpen] = useState(false)

  const isEnglish = language === 'en'
  const enlaceCuenta = isAuthenticated ? '/mi-cuenta' : '/login'

  const textos = {
    home: isEnglish ? 'Home' : 'Inicio',
    catalog: isEnglish ? 'Catalog' : 'Catálogo',
    services: isEnglish ? 'Services' : 'Servicios',
    about: isEnglish ? 'About us' : 'Nosotros',
    contact: isEnglish ? 'Contact' : 'Contacto',
    login: isEnglish ? 'Log in' : 'Inicia sesión',
    cart: isEnglish ? 'Shopping bag' : 'Carrito',
    account: isEnglish ? 'Go to my account' : 'Ir a mi cuenta',
    menu: isEnglish ? 'Open menu' : 'Abrir menú',
    language: isEnglish ? 'Language' : 'Idioma',
  }

  const saludo = isAuthenticated
    ? `${isEnglish ? 'Hi' : 'Hola'}, ${user?.name}`
    : textos.login

  const cambiarIdioma = () => {
    changeLanguage(isEnglish ? 'es' : 'en')
  }

  const cerrarMenu = () => {
    setMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 bg-[#FDFBF7] text-[#6B5343] shadow-sm">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">

        {/* LOGO Y NOMBRE */}
        <Link
          to="/"
          onClick={cerrarMenu}
          className="flex shrink-0 items-center gap-3"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#B9D9E8] bg-[#EAF5F9] shadow-sm">
            <span className="text-lg font-bold tracking-tighter text-[#725D4F]">
              D<span className="text-[#85B5CD]">B</span>
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-[0.16em]">
              DREAMY
            </span>

            <span className="text-[10px] tracking-[0.48em] text-[#85B5CD]">
              BEAUTY
            </span>
          </div>
        </Link>

        {/* NAVEGACIÓN DESKTOP */}
        <div className="hidden items-center gap-7 text-sm font-medium md:flex">
          <Link to="/" className="transition hover:text-[#85B5CD]">
            {textos.home}
          </Link>

          <Link to="/catalogo" className="transition hover:text-[#85B5CD]">
            {textos.catalog}
          </Link>

          <Link to="/servicios" className="transition hover:text-[#85B5CD]">
            {textos.services}
          </Link>

          <Link to="/nosotros" className="transition hover:text-[#85B5CD]">
            {textos.about}
          </Link>

          <Link to="/contacto" className="transition hover:text-[#85B5CD]">
            {textos.contact}
          </Link>
        </div>

        {/* ACCIONES */}
        <div className="flex items-center gap-3 sm:gap-5">

          {/* SELECTOR DE IDIOMA */}
          <button
            type="button"
            onClick={cambiarIdioma}
            aria-label={textos.language}
            title={textos.language}
            className="flex items-center gap-1.5 rounded-full border border-[#E5D9CD] px-3 py-2 text-xs font-semibold transition hover:bg-[#EAF5F9] hover:text-[#85B5CD]"
          >
            <Languages size={16} />
            {isEnglish ? 'EN' : 'ES'}
          </button>

          {/* CUENTA */}
          <Link
            to={enlaceCuenta}
            aria-label={isAuthenticated ? textos.account : textos.login}
            className="flex items-center gap-2 transition hover:text-[#85B5CD]"
          >
            <User size={21} />

            <span className="hidden max-w-32 truncate text-sm font-semibold sm:inline">
              {saludo}
            </span>
          </Link>

          {/* CARRITO */}
          <Link
            to="/carrito"
            aria-label={textos.cart}
            className="relative transition hover:text-[#85B5CD]"
          >
            <ShoppingBag size={22} />

            {totalItems > 0 && (
              <span className="absolute -right-3 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#A9D0E3] text-[10px] font-bold text-[#594A40]">
                {totalItems}
              </span>
            )}
          </Link>

          {/* BOTÓN MENÚ MÓVIL */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden"
            aria-label={textos.menu}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* MENÚ MÓVIL */}
      {menuOpen && (
        <div className="flex flex-col gap-5 border-t border-[#E5D9CD] bg-[#FDFBF7] px-6 py-5 text-sm md:hidden">

          <Link onClick={cerrarMenu} to="/">
            {textos.home}
          </Link>

          <Link onClick={cerrarMenu} to="/catalogo">
            {textos.catalog}
          </Link>

          <Link onClick={cerrarMenu} to="/servicios">
            {textos.services}
          </Link>

          <Link onClick={cerrarMenu} to="/nosotros">
            {textos.about}
          </Link>

          <Link onClick={cerrarMenu} to="/contacto">
            {textos.contact}
          </Link>

          <Link onClick={cerrarMenu} to={enlaceCuenta}>
            {saludo}
          </Link>
        </div>
      )}
    </header>
  )
}
