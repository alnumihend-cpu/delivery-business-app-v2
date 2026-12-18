import { useState } from 'react'
import { useAuth } from '../context/useAuth.js'

function EmployeeManagement() {
  const { employees, user, addEmployee, removeEmployee } = useAuth()
  const [form, setForm] = useState({ employeeId: '', name: '', role: 'Delivery Worker', password: '' })
  const [message, setMessage] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const employee = {
      employeeId: form.employeeId.trim(),
      name: form.name.trim(),
      role: form.role,
      password: form.password,
    }

    if (!addEmployee(employee)) {
      setMessage('That employee ID is already in use.')
      return
    }

    setForm({ employeeId: '', name: '', role: 'Delivery Worker', password: '' })
    setMessage('Demo employee account added for this session.')
  }

  return (
    <section className="employee-management" aria-labelledby="employees-heading">
      <div className="section-heading">
        <p className="eyebrow">TEAM ACCESS</p>
        <h2 id="employees-heading">Employee accounts</h2>
      </div>
      <p className="employee-security-note">
        Demo accounts exist in memory only. Create production accounts through Supabase Auth.
      </p>
      <form className="employee-form" onSubmit={handleSubmit}>
        <label>
          Employee ID
          <input
            value={form.employeeId}
            onChange={(event) => setForm({ ...form, employeeId: event.target.value })}
            required
          />
        </label>
        <label>
          Employee name
          <input
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            required
          />
        </label>
        <label>
          Role
          <select
            value={form.role}
            onChange={(event) => setForm({ ...form, role: event.target.value })}
          >
            <option>Delivery Worker</option>
            <option>Manager</option>
          </select>
        </label>
        <label>
          Temporary demo password
          <input
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            required
          />
        </label>
        {message && <p className="employee-feedback" role="status">{message}</p>}
        <button type="submit">Add demo account</button>
      </form>
      <ul className="employee-list">
        {employees.map((employee) => (
          <li key={employee.employeeId}>
            <div>
              <strong>{employee.name}</strong>
              <span>{employee.employeeId} · {employee.role}</span>
            </div>
            {employee.employeeId !== user.employeeId && (
              <button
                className="employee-remove"
                type="button"
                onClick={() => removeEmployee(employee.employeeId)}
                aria-label={`Remove ${employee.name}`}
              >
                Remove
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default EmployeeManagement
