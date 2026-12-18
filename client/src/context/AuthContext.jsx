import { useState } from 'react'
import { DEMO_ACCOUNTS } from '../auth/demoAccounts.js'
import { AuthContext } from './authContext.js'

export function AuthProvider({ children }) {
  const [accounts, setAccounts] = useState(DEMO_ACCOUNTS)
  const [user, setUser] = useState(null)

  function signIn(employeeId, password) {
    const account = accounts.find(
      (candidate) =>
        candidate.employeeId.toLowerCase() === employeeId.trim().toLowerCase() &&
        candidate.password === password,
    )

    if (!account) return false

    setUser({
      employeeId: account.employeeId,
      name: account.name,
      role: account.role,
    })
    return true
  }

  function signOut() {
    setUser(null)
  }

  function addEmployee(employee) {
    const duplicate = accounts.some(
      (account) =>
        account.employeeId.toLowerCase() === employee.employeeId.toLowerCase(),
    )
    if (duplicate) return false

    setAccounts((currentAccounts) => [...currentAccounts, employee])
    return true
  }

  function removeEmployee(employeeId) {
    if (employeeId === user?.employeeId) return false
    setAccounts((currentAccounts) =>
      currentAccounts.filter((account) => account.employeeId !== employeeId),
    )
    return true
  }

  const employees = accounts.map(({ employeeId, name, role }) => ({
    employeeId,
    name,
    role,
  }))

  return (
    <AuthContext.Provider
      value={{ user, employees, signIn, signOut, addEmployee, removeEmployee }}
    >
      {children}
    </AuthContext.Provider>
  )
}
