import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './index.css'
import BusinessPortal from './App.jsx'
import BusinessAccessRoute from './components/BusinessAccessRoute.jsx'
import HomePage from './pages/HomePage.jsx'
import BusinessLogin from './pages/BusinessLogin.jsx'
import RetailerPortal from './pages/RetailerPortal.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { OrdersProvider } from './context/OrdersContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <OrdersProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/business/login" element={<BusinessLogin />} />
            <Route
              path="/business"
              element={
                <BusinessAccessRoute>
                  <BusinessPortal />
                </BusinessAccessRoute>
              }
            />
            <Route path="/retailer" element={<RetailerPortal />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </OrdersProvider>
    </AuthProvider>
  </StrictMode>,
)
