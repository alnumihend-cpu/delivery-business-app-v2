import { useEffect, useState } from 'react'
import { OrdersContext } from './ordersContext.js'
const ORDERS_STORAGE_KEY = 'delivery-business-orders'

function readSavedOrders() {
  try {
    const savedOrders = window.localStorage.getItem(ORDERS_STORAGE_KEY)
    const parsedOrders = savedOrders ? JSON.parse(savedOrders) : []
    return Array.isArray(parsedOrders) ? parsedOrders : []
  } catch {
    return []
  }
}

export function OrdersProvider({ children }) {
  const [orders, setOrders] = useState(readSavedOrders)

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders))
    } catch {
      // Keep order entry available when browser storage is unavailable.
    }
  }, [orders])

  useEffect(() => {
    function syncSavedOrders(event) {
      if (event.key !== ORDERS_STORAGE_KEY) return
      try {
        const parsedOrders = event.newValue ? JSON.parse(event.newValue) : []
        setOrders(Array.isArray(parsedOrders) ? parsedOrders : [])
      } catch {
        setOrders([])
      }
    }

    window.addEventListener('storage', syncSavedOrders)
    return () => window.removeEventListener('storage', syncSavedOrders)
  }, [])

  function submitOrder(order) {
    const id = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`
    setOrders((currentOrders) => [
      ...currentOrders,
      {
        ...order,
        id,
        retailerId: order.retailerId ?? null,
        status: 'Pending',
        submittedAt: new Date().toISOString(),
      },
    ])
  }

  function updateOrderStatus(orderId, status) {
    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === orderId ? { ...order, status } : order,
      ),
    )
  }

  function updateOrderAssignment(orderId, employeeId) {
    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === orderId
          ? { ...order, assignedEmployeeId: employeeId || null }
          : order,
      ),
    )
  }

  return (
    <OrdersContext.Provider
      value={{ orders, submitOrder, updateOrderStatus, updateOrderAssignment }}
    >
      {children}
    </OrdersContext.Provider>
  )
}
