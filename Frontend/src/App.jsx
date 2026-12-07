
import { Routes, Route, Navigate } from 'react-router-dom'

import MainLayout from './components/layout/MainLayout'
import ChatBot from './components/chatbot/ChatBot'

import Home from './pages/Home'
import About from './pages/About'
import Contact from './pages/Contact'
import Login from './pages/Login'
import RecoverPassword from './pages/RecoverPassword'
import ResetPassword from './pages/ResetPassword'
import Catalog from './pages/Catalog'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Services from './pages/Services'

import CustomerDashboard from './pages/CustomerDashboard'
import AdminDashboard from './pages/AdminDashboard'
import EmployeeDashboard from './pages/EmployeeDashboard'

import { useAuth } from './context/AuthContext'

function RutaProtegida({ children, requiredRole }) {
  const { user, isAuthenticated, loadingAuth } = useAuth()

  if (loadingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FDFBF7] text-[#6B5343]">
        Cargando tu cuenta...
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (requiredRole && user?.role !== requiredRole) {
    if (user?.role === 'administrador') {
      return <Navigate to="/admin" replace />
    }

    if (user?.role === 'empleado') {
      return <Navigate to="/empleado" replace />
    }

    if (user?.role === 'cliente') {
      return <Navigate to="/mi-cuenta" replace />
    }

    return <Navigate to="/" replace />
  }

  return children
}

function App() {
  return (
    <>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/nosotros" element={<About />} />
          <Route path="/contacto" element={<Contact />} />
          <Route path="/login" element={<Login />} />

          <Route
            path="/recuperar-contrasena"
            element={<RecoverPassword />}
          />

          <Route
            path="/restablecer-contrasena"
            element={<ResetPassword />}
          />

          <Route path="/catalogo" element={<Catalog />} />
          <Route path="/producto/:id" element={<ProductDetail />} />
          <Route path="/carrito" element={<Cart />} />

          <Route
            path="/checkout"
            element={
              <RutaProtegida requiredRole="cliente">
                <Checkout />
              </RutaProtegida>
            }
          />

          <Route path="/servicios" element={<Services />} />
        </Route>

        <Route
          path="/mi-cuenta"
          element={
            <RutaProtegida requiredRole="cliente">
              <CustomerDashboard />
            </RutaProtegida>
          }
        />

        <Route
          path="/admin"
          element={
            <RutaProtegida requiredRole="administrador">
              <AdminDashboard />
            </RutaProtegida>
          }
        />

        <Route
          path="/empleado"
          element={
            <RutaProtegida requiredRole="empleado">
              <EmployeeDashboard />
            </RutaProtegida>
          }
        />
      </Routes>

      <ChatBot />
    </>
  )
}

export default App
