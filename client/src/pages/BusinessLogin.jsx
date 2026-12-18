import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { DEMO_ACCOUNTS } from '../auth/demoAccounts.js'
import { useAuth } from '../context/useAuth.js'

function BusinessLogin() {
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const [employeeId, setEmployeeId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  if (user) return <Navigate to="/business" replace />

  function handleSubmit(event) {
    event.preventDefault()
    if (!signIn(employeeId, password)) {
      setError('Employee ID or password was not recognized.')
      return
    }
    navigate('/business', { replace: true })
  }

  return (
    <main className="login-shell">
      <a className="login-home-link" href="/">Delivery Business</a>
      <section className="login-panel" aria-labelledby="login-heading">
        <p className="eyebrow">EMPLOYEE ACCESS</p>
        <h1 id="login-heading">Business Portal sign in</h1>
        <p className="login-description">Sign in with your employee credentials to continue.</p>
        <form className="login-form" onSubmit={handleSubmit}>
          <label htmlFor="employee-id">Employee ID</label>
          <input
            id="employee-id"
            name="employeeId"
            autoComplete="username"
            value={employeeId}
            onChange={(event) => setEmployeeId(event.target.value)}
            required
          />
          <label htmlFor="employee-password">Password</label>
          <input
            id="employee-password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit">Sign in</button>
        </form>
        <aside className="demo-login-note">
          <strong>Fictional UI test accounts</strong>
          <p>These in-memory demo credentials are not production authentication.</p>
          {DEMO_ACCOUNTS.map((account) => (
            <p key={account.employeeId}>
              {account.role}: <code>{account.employeeId}</code> / <code>{account.password}</code>
            </p>
          ))}
        </aside>
      </section>
    </main>
  )
}

export default BusinessLogin
