import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

function BusinessAccessRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/business/login" replace />
}

export default BusinessAccessRoute
