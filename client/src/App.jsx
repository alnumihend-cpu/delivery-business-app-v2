import { useEffect, useState } from 'react'
import { useOrders } from './context/useOrders.js'
import { useAuth } from './context/useAuth.js'
import SiteNav from './components/SiteNav.jsx'
import EmployeeManagement from './components/EmployeeManagement.jsx'
import DeliveryWorkerDashboard from './components/DeliveryWorkerDashboard.jsx'
import './App.css'

function readSavedData(key, fallback) {
  try {
    const savedData = window.localStorage.getItem(key)
    if (!savedData) return fallback
    const parsedData = JSON.parse(savedData)
    if (Array.isArray(fallback)) {
      return Array.isArray(parsedData) ? parsedData : fallback
    }
    if (fallback && typeof fallback === 'object') {
      return parsedData && typeof parsedData === 'object' && !Array.isArray(parsedData)
        ? parsedData
        : fallback
    }
    return parsedData
  } catch {
    return fallback
  }
}

function normalizeStoreValue(value) {
  return value.trim().replace(/\s+/g, ' ').toLocaleLowerCase()
}

function formatDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date)
}

function formatDateTimeInput(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return localDate.toISOString().slice(0, 16)
}

function formatCurrency(amountCents) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amountCents / 100)
}

function BusinessPortal() {
  const { orders, updateOrderStatus } = useOrders()
  const { user, employees } = useAuth()
  const [stores, setStores] = useState(() => readSavedData('delivery-business-stores', []))
  const [nextStoreId, setNextStoreId] = useState(() =>
    stores.reduce((nextId, store) => Math.max(nextId, Number(store.id) + 1), 1),
  )
  const [storeName, setStoreName] = useState('')
  const [storeAddress, setStoreAddress] = useState('')
  const [storeContact, setStoreContact] = useState('')
  const [formError, setFormError] = useState('')
  const [deliveries, setDeliveries] = useState(() =>
    readSavedData('delivery-business-deliveries', []),
  )
  const [nextDeliveryId, setNextDeliveryId] = useState(() =>
    deliveries.reduce((nextId, delivery) => Math.max(nextId, Number(delivery.id) + 1), 1),
  )
  const [selectedStoreId, setSelectedStoreId] = useState('')
  const [deliveryEmployeeId, setDeliveryEmployeeId] = useState('')
  const [deliveryType, setDeliveryType] = useState('Store visit')
  const [deliveryScheduledAt, setDeliveryScheduledAt] = useState('')
  const [deliveryPriority, setDeliveryPriority] = useState('Normal')
  const [deliveryInstructions, setDeliveryInstructions] = useState('')
  const [deliveryError, setDeliveryError] = useState('')
  const [balances, setBalances] = useState(() =>
    readSavedData('delivery-business-balances', {}),
  )
  const [charges, setCharges] = useState(() =>
    readSavedData('delivery-business-charges', []),
  )
  const [nextChargeId, setNextChargeId] = useState(() =>
    charges.reduce((nextId, charge) => Math.max(nextId, Number(charge.id) + 1), 1),
  )
  const [owedStoreId, setOwedStoreId] = useState('')
  const [owedAmount, setOwedAmount] = useState('')
  const [collectedAmount, setCollectedAmount] = useState('')
  const [totalCollectedAmount, setTotalCollectedAmount] = useState('')
  const [isFullyPaidEntry, setIsFullyPaidEntry] = useState(false)
  const [paymentEntryError, setPaymentEntryError] = useState('')
  const [payments, setPayments] = useState(() =>
    readSavedData('delivery-business-payments', []),
  )
  const [managerPaymentMethod, setManagerPaymentMethod] = useState('Cash')
  const [managerPaymentNotes, setManagerPaymentNotes] = useState('')
  const [managerPaymentSubmitted, setManagerPaymentSubmitted] = useState(false)
  const [paymentEmployeeFilter, setPaymentEmployeeFilter] = useState('')
  const [paymentStoreFilter, setPaymentStoreFilter] = useState('')
  const [paymentDateFilter, setPaymentDateFilter] = useState('')

  useEffect(() => {
    const businessData = {
      'delivery-business-stores': stores,
      'delivery-business-deliveries': deliveries,
      'delivery-business-balances': balances,
      'delivery-business-charges': charges,
      'delivery-business-payments': payments,
    }
    Object.entries(businessData).forEach(([key, value]) => {
      try {
        window.localStorage.setItem(key, JSON.stringify(value))
      } catch {
        // Keep the demo dashboard usable when browser storage is unavailable.
      }
    })
  }, [stores, deliveries, balances, charges, payments])

  useEffect(() => {
    const setters = {
      'delivery-business-stores': setStores,
      'delivery-business-deliveries': setDeliveries,
      'delivery-business-balances': setBalances,
      'delivery-business-charges': setCharges,
      'delivery-business-payments': setPayments,
    }
    const defaults = {
      'delivery-business-stores': [],
      'delivery-business-deliveries': [],
      'delivery-business-balances': {},
      'delivery-business-charges': [],
      'delivery-business-payments': [],
    }

    function syncBusinessData(event) {
      const setter = setters[event.key]
      if (!setter) return

      try {
        const parsedData = event.newValue === null
          ? defaults[event.key]
          : JSON.parse(event.newValue)
        setter(parsedData)
      } catch {
        setter(defaults[event.key])
      }
    }

    window.addEventListener('storage', syncBusinessData)
    return () => window.removeEventListener('storage', syncBusinessData)
  }, [])

  function handleUpdateOrderStatus(order, status) {
    updateOrderStatus(order.id, status)

    const linkedDelivery = deliveries.find(
      (delivery) => delivery.orderId === order.id,
    )
    if (
      linkedDelivery &&
      ['Out for Delivery', 'Delivered', 'Unable to Deliver'].includes(status)
    ) {
      handleUpdateDelivery(linkedDelivery.id, { status })
    }

    if (status !== 'Delivered' || order.status === 'Delivered') {
      return
    }

    const storeName = normalizeStoreValue(order.storeName)
    const storeAddress = normalizeStoreValue(order.storeAddress)
    const lastDeliveryDate = new Date().toISOString()

    setStores((currentStores) =>
      currentStores.map((store) =>
        normalizeStoreValue(store.name) === storeName &&
        normalizeStoreValue(store.address) === storeAddress
          ? { ...store, lastDeliveryDate, followUpCompletedAt: null }
          : store,
      ),
    )
  }

  function handleSubmit(event) {
    event.preventDefault()

    const name = storeName.trim()
    const address = storeAddress.trim()

    if (!name || !address) {
      setFormError('Please enter both a store name and an address.')
      return
    }

    setStores([
      ...stores,
      { id: nextStoreId, name, address, contact: storeContact.trim() },
    ])
    setNextStoreId(nextStoreId + 1)
    setStoreName('')
    setStoreAddress('')
    setStoreContact('')
    setFormError('')
  }

  function handleAddDelivery(event) {
    event.preventDefault()

    const storeId = Number(selectedStoreId)
    const selectedStore = stores.find((store) => store.id === storeId)

    if (!selectedStore) {
      setDeliveryError('Please select a store before adding a delivery.')
      return
    }

    setDeliveries((currentDeliveries) => [
      ...currentDeliveries,
      {
        id: nextDeliveryId,
        storeId,
        type: deliveryType,
        status: 'Assigned',
        assignedEmployeeId: deliveryEmployeeId,
        scheduledAt: deliveryScheduledAt,
        priority: deliveryPriority,
        instructions: deliveryInstructions.trim(),
        workerNotes: '',
        collectedPaymentCents: 0,
      },
    ])
    setNextDeliveryId(nextDeliveryId + 1)
    setSelectedStoreId('')
    setDeliveryEmployeeId('')
    setDeliveryType('Store visit')
    setDeliveryScheduledAt('')
    setDeliveryPriority('Normal')
    setDeliveryInstructions('')
    setDeliveryError('')
  }

  function handleUpdateDelivery(deliveryId, updates) {
    const currentDelivery = deliveries.find(
      (delivery) => delivery.id === deliveryId,
    )
    setDeliveries((currentDeliveries) =>
      currentDeliveries.map((delivery) =>
        delivery.id === deliveryId ? { ...delivery, ...updates } : delivery,
      ),
    )
    if (
      currentDelivery &&
      updates.status === 'Delivered' &&
      currentDelivery.status !== 'Delivered'
    ) {
      setStores((currentStores) =>
        currentStores.map((store) =>
          store.id === currentDelivery.storeId
            ? {
                ...store,
                lastDeliveryDate: new Date().toISOString(),
                followUpCompletedAt: null,
              }
            : store,
        ),
      )
    }
    if (currentDelivery?.orderId && updates.status) {
      const relatedOrder = orders.find((order) => order.id === currentDelivery.orderId)
      if (relatedOrder) {
        updateOrderStatus(
          relatedOrder.id,
          updates.status === 'Assigned' ? 'Accepted' : updates.status,
        )
      }
    }
  }

  function handleAssignDelivery(deliveryId, employeeId) {
    handleUpdateDelivery(deliveryId, { assignedEmployeeId: employeeId || null })
  }

  function handleAssignOrder(event, order) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const assignment = {
      orderId: order.id,
      storeId:
        stores.find(
          (store) =>
            normalizeStoreValue(store.name) === normalizeStoreValue(order.storeName) &&
            normalizeStoreValue(store.address) === normalizeStoreValue(order.storeAddress),
        )?.id ?? null,
      type: 'Customer order',
      assignedEmployeeId: formData.get('assignedEmployeeId'),
      scheduledAt: formData.get('scheduledAt'),
      priority: formData.get('priority'),
      instructions: formData.get('instructions').trim(),
      workerNotes: '',
      collectedPaymentCents: 0,
    }
    const existingAssignment = deliveries.find(
      (delivery) => delivery.orderId === order.id,
    )

    if (existingAssignment) {
      handleUpdateDelivery(existingAssignment.id, {
        ...assignment,
        status: existingAssignment.status,
        workerNotes: existingAssignment.workerNotes || '',
        collectedPaymentCents: existingAssignment.collectedPaymentCents || 0,
      })
      return
    }

    setDeliveries((currentDeliveries) => [
      ...currentDeliveries,
      { ...assignment, id: nextDeliveryId, status: 'Assigned' },
    ])
    setNextDeliveryId((currentId) => currentId + 1)
  }

  function getOrderAssignment(orderId) {
    return deliveries.find((delivery) => delivery.orderId === orderId)
  }

  function handleRecordStoreAmounts({
    storeId,
    owedAmountCents = 0,
    collectedAmountCents = 0,
    recordUnknownAmount = false,
    recordCharge = owedAmountCents > 0,
    paymentMethod = managerPaymentMethod,
    notes = managerPaymentNotes,
    paymentId,
  }) {
    const store = stores.find((item) => item.id === storeId)
    if (!store) return false

    const currentBalance = balances[storeId] || 0
    const updatedBalance = currentBalance + owedAmountCents
    const numericCollectedAmount = collectedAmountCents ?? 0
    const appliedAmountCents = Math.min(numericCollectedAmount, updatedBalance)
    setBalances((currentBalances) => ({
      ...currentBalances,
      [storeId]: updatedBalance - appliedAmountCents,
    }))
    if (recordCharge) {
      setCharges((currentCharges) => [
        ...currentCharges,
        {
          id: nextChargeId,
          storeId,
          amountCents: owedAmountCents,
        },
      ])
      setNextChargeId((currentId) => currentId + 1)
    }

    if (numericCollectedAmount > 0 || recordUnknownAmount) {
      const payment = {
        id: paymentId,
        storeId,
        storeName: store.name,
        amountCents: recordUnknownAmount ? null : numericCollectedAmount,
        appliedAmountCents,
        recordedByName: user.name,
        recordedByEmployeeId: user.employeeId,
        recordedAt: new Date().toISOString(),
        paymentMethod,
        notes: notes.trim(),
      }
      setPayments((currentPayments) =>
        currentPayments.some((item) => item.id === payment.id)
          ? currentPayments
          : [...currentPayments, payment],
      )
    }
    return true
  }

  function handleWorkerStoreAmounts({
    storeId,
    owedAmountCents,
    collectedAmountCents,
    settleBalance,
    paymentMethod,
    notes,
  }) {
    const assignedToWorker = deliveries.some(
      (delivery) =>
        delivery.storeId === storeId &&
        delivery.assignedEmployeeId === user.employeeId,
    )
    if (!assignedToWorker) return false

    const currentBalance = balances[storeId] || 0
    const totalOwedCents = owedAmountCents || 0
    const totalCollectedCents = settleBalance
      ? currentBalance
      : collectedAmountCents || 0

    if (settleBalance && currentBalance <= 0) return false
    if (totalOwedCents <= 0 && totalCollectedCents <= 0) return false

    return handleRecordStoreAmounts({
      storeId,
      owedAmountCents: totalOwedCents,
      collectedAmountCents: totalCollectedCents,
      recordCharge: totalOwedCents > 0,
      paymentMethod,
      notes,
      paymentId: globalThis.crypto.randomUUID(),
    })
  }

  function handleMarkFollowUpComplete(storeId) {
    setStores((currentStores) =>
      currentStores.map((store) =>
        store.id === storeId
          ? { ...store, followUpCompletedAt: new Date().toISOString() }
          : store,
      ),
    )
  }

  function getFollowUp(store) {
    if (!store.lastDeliveryDate) return { dueDate: null, isDue: false }
    const dueDate = new Date(store.lastDeliveryDate)
    dueDate.setDate(dueDate.getDate() + 30)
    const completedAfterDelivery =
      store.followUpCompletedAt &&
      new Date(store.followUpCompletedAt) >= new Date(store.lastDeliveryDate)
    return {
      dueDate,
      isDue: !completedAfterDelivery && dueDate <= new Date(),
    }
  }

  function handleRecordAmounts(event) {
    event.preventDefault()
    if (managerPaymentSubmitted) return
    const paymentId = globalThis.crypto.randomUUID()

    const storeId = Number(owedStoreId)
    const hasOwedAmount = owedAmount.trim() !== ''
    const hasCollectedAmount = collectedAmount.trim() !== ''
    const hasTotalCollectedAmount = totalCollectedAmount.trim() !== ''
    const owedAmountCents = hasOwedAmount
      ? Math.round(Number(owedAmount) * 100)
      : 0
    const collectedAmountCents = hasCollectedAmount
      ? Math.round(Number(collectedAmount) * 100)
      : 0
    const totalCollectedAmountCents = hasTotalCollectedAmount
      ? Math.round(Number(totalCollectedAmount) * 100)
      : null
    const storeExists = stores.some((store) => store.id === storeId)

    if (
      !storeExists ||
      (isFullyPaidEntry && (hasOwedAmount || hasCollectedAmount)) ||
      (hasOwedAmount && !Number.isFinite(owedAmountCents)) ||
      owedAmountCents < 0 ||
      (hasCollectedAmount && !Number.isFinite(collectedAmountCents)) ||
      collectedAmountCents < 0 ||
      (hasTotalCollectedAmount &&
        (!Number.isFinite(totalCollectedAmountCents) ||
          totalCollectedAmountCents < 0))
    ) {
      setPaymentEntryError(
        isFullyPaidEntry
          ? 'Leave Amount Owed and Payment Collected blank when using the fully paid option.'
          : 'Select a store and enter amounts of zero or more.',
      )
      return
    }

    if (
      !isFullyPaidEntry &&
      !hasOwedAmount &&
      !hasCollectedAmount
    ) {
      setPaymentEntryError(
        'Enter an amount owed or collected, or select Store has fully paid.',
      )
      return
    }

    const currentBalance = balances[storeId] || 0
    const store = stores.find((item) => item.id === storeId)

    if (isFullyPaidEntry && currentBalance > 0) {
      if (hasTotalCollectedAmount && totalCollectedAmountCents !== currentBalance) {
        setPaymentEntryError(
          `Enter the remaining balance of ${formatCurrency(currentBalance)}, or leave this optional amount blank.`,
        )
        return
      }
      if (!window.confirm(
        `Confirm ${store.name} has paid the remaining balance of ${formatCurrency(currentBalance)}?`,
      )) return

      handleRecordStoreAmounts({
        storeId,
        collectedAmountCents: currentBalance,
        paymentMethod: managerPaymentMethod,
        notes: managerPaymentNotes,
        paymentId,
      })
    } else if (isFullyPaidEntry) {
      if (totalCollectedAmountCents === null && !window.confirm(
        `Confirm ${store.name} is fully paid? The collected amount will be shown as Not recorded.`,
      )) return

      const recordedAmountCents = totalCollectedAmountCents ?? 0
      handleRecordStoreAmounts({
        storeId,
        owedAmountCents: recordedAmountCents,
        collectedAmountCents: recordedAmountCents,
        recordCharge: true,
        recordUnknownAmount: totalCollectedAmountCents === null,
        paymentMethod: managerPaymentMethod,
        notes: managerPaymentNotes,
        paymentId,
      })
    } else {
      handleRecordStoreAmounts({
        storeId,
        owedAmountCents,
        collectedAmountCents,
        recordCharge: hasOwedAmount,
        paymentMethod: managerPaymentMethod,
        notes: managerPaymentNotes,
        paymentId,
      })
    }

    setOwedStoreId('')
    setOwedAmount('')
    setCollectedAmount('')
    setTotalCollectedAmount('')
    setIsFullyPaidEntry(false)
    setPaymentEntryError('')
    setManagerPaymentSubmitted(true)
    setManagerPaymentNotes('')
  }

  function handleMarkFullyPaid(storeId) {
    const store = stores.find((item) => item.id === storeId)
    const remainingBalanceCents = balances[storeId] || 0
    const hasRecordedCharges = charges.some(
      (charge) => charge.storeId === storeId,
    )

    if (!store || !hasRecordedCharges || remainingBalanceCents <= 0) {
      return
    }

    const confirmed = window.confirm(
      `Has ${store.name} paid its entire remaining balance of ${formatCurrency(remainingBalanceCents)}?`,
    )

    if (!confirmed) {
      return
    }

    handleRecordStoreAmounts({
      storeId,
      collectedAmountCents: remainingBalanceCents,
      paymentMethod: managerPaymentMethod,
      notes: managerPaymentNotes,
      paymentId: globalThis.crypto.randomUUID(),
    })
  }

  const deliveryWorkers = employees.filter(
    (employee) => employee.role === 'Delivery Worker',
  )
  const pendingDeliveries = deliveries.filter(
    (delivery) =>
      !['Delivered', 'Unable to Deliver', 'completed'].includes(delivery.status),
  )
  const completedDeliveries = deliveries.filter((delivery) =>
    ['Delivered', 'completed'].includes(delivery.status),
  )
  const pendingOrderCount = orders.filter(
    (order) => order.status === 'Pending',
  ).length
  const overdueFollowUpCount = stores.filter(
    (store) => getFollowUp(store).isDue,
  ).length
  const assignedDeliveryCount = deliveries.filter(
    (delivery) => Boolean(delivery.assignedEmployeeId),
  ).length
  const employeeWorkloads = deliveryWorkers.map((employee) => {
    const employeeDeliveries = deliveries.filter(
      (delivery) => delivery.assignedEmployeeId === employee.employeeId,
    )
    return {
      ...employee,
      assigned: employeeDeliveries.filter((delivery) =>
        ['Assigned', 'pending', 'Unable to Deliver'].includes(delivery.status),
      ).length,
      inProgress: employeeDeliveries.filter((delivery) =>
        ['Out for Delivery', 'in-progress'].includes(delivery.status),
      ).length,
      completed: employeeDeliveries.filter((delivery) =>
        ['Delivered', 'completed'].includes(delivery.status),
      ).length,
    }
  })
  const filteredPayments = payments.filter((payment) => {
    const employeeMatches = !paymentEmployeeFilter ||
      (paymentEmployeeFilter === 'legacy'
        ? !payment.recordedByEmployeeId
        : payment.recordedByEmployeeId === paymentEmployeeFilter)
    const storeMatches = !paymentStoreFilter ||
      String(payment.storeId) === paymentStoreFilter
    const dateMatches = !paymentDateFilter ||
      payment.recordedAt?.slice(0, 10) === paymentDateFilter
    return employeeMatches && storeMatches && dateMatches
  })
  const filteredCollectedCents = filteredPayments.reduce(
    (total, payment) =>
      total + (Number.isFinite(payment.amountCents) ? payment.amountCents : 0),
    0,
  )
  const employeePaymentTotals = employees.map((employee) => ({
    ...employee,
    collectedCents: payments
      .filter((payment) => payment.recordedByEmployeeId === employee.employeeId)
      .reduce(
        (total, payment) =>
          total + (Number.isFinite(payment.amountCents) ? payment.amountCents : 0),
        0,
      ),
  }))
  const storePaymentSummaries = stores.map((store) => {
    const totalOwedCents = charges
      .filter((charge) => charge.storeId === store.id)
      .reduce((total, charge) => total + charge.amountCents, 0)
    const amountPaidCents = payments
      .filter((payment) => payment.storeId === store.id)
      .reduce((total, payment) => total + payment.appliedAmountCents, 0)
    const hasUnrecordedPayment = payments.some(
      (payment) => payment.storeId === store.id && payment.amountCents === null,
    )
    const recordedAmountPaidCents = payments
      .filter(
        (payment) =>
          payment.storeId === store.id && payment.amountCents !== null,
      )
      .reduce((total, payment) => total + payment.appliedAmountCents, 0)
    const remainingBalanceCents = balances[store.id] || 0
    const storeDeliveries = deliveries.filter(
      (delivery) => delivery.storeId === store.id,
    )
    const pendingCount = storeDeliveries.filter(
      (delivery) => delivery.status === 'pending',
    ).length
    const completedCount = storeDeliveries.filter(
      (delivery) => delivery.status === 'completed',
    ).length

    let deliverySummary = 'No Deliveries'
    if (pendingCount > 0 || completedCount > 0) {
      const deliveryParts = []
      if (pendingCount > 0) deliveryParts.push(`${pendingCount} Pending`)
      if (completedCount > 0) deliveryParts.push(`${completedCount} Completed`)
      deliverySummary = deliveryParts.join(', ')
    }

    return {
      ...store,
      totalOwedCents,
      amountPaidCents,
      hasUnrecordedPayment,
      recordedAmountPaidCents,
      remainingBalanceCents,
      hasCharges: charges.some((charge) => charge.storeId === store.id),
      deliverySummary,
    }
  })
  const storeBalanceGroups = [
    {
      title: 'Still Owe',
      statusClass: 'is-outstanding',
      stores: storePaymentSummaries.filter(
        (store) => store.remainingBalanceCents > 0,
      ),
      emptyMessage: 'No stores currently owe money.',
    },
    {
      title: 'Fully Paid',
      statusClass: 'is-paid',
      stores: storePaymentSummaries.filter(
        (store) => store.hasCharges && store.remainingBalanceCents === 0,
      ),
      emptyMessage: 'No stores with recorded charges are fully paid yet.',
    },
    {
      title: 'No Balance Recorded',
      statusClass: 'is-unrecorded',
      stores: storePaymentSummaries.filter((store) => !store.hasCharges),
      emptyMessage: 'Every store has a recorded charge.',
    },
  ]
  const stillOweStores = storeBalanceGroups[0].stores
  const fullyPaidStores = storeBalanceGroups[1].stores
  const noBalanceStores = storeBalanceGroups[2].stores
  const totalOutstandingCents = stillOweStores.reduce(
    (total, store) => total + store.remainingBalanceCents,
    0,
  )
  const selectedPaymentBalanceCents = balances[Number(owedStoreId)] || 0

  function renderBalanceStore(store, showPaymentDetails) {
    const paymentStatus = !store.hasCharges
      ? 'No Balance Recorded'
      : store.remainingBalanceCents === 0
        ? 'Fully Paid'
        : 'Still Owe'
    const paymentStatusClass = !store.hasCharges
      ? 'is-unrecorded'
      : store.remainingBalanceCents === 0
        ? 'is-paid'
        : 'is-outstanding'

    return (
      <li className="balance-item" key={store.id}>
        <div className="balance-store">
          <h4>{store.name}</h4>
          <p>{store.address}</p>
        </div>
        <div className="balance-details">
          {showPaymentDetails && (
            <>
              <p>
                <span>Total amount owed</span>
                <strong>{formatCurrency(store.totalOwedCents)}</strong>
              </p>
              <p>
                <span>Amount paid</span>
                <strong>
                  {store.hasUnrecordedPayment &&
                  store.recordedAmountPaidCents === 0
                    ? 'Not recorded'
                    : formatCurrency(store.amountPaidCents)}
                </strong>
              </p>
            </>
          )}
          {!showPaymentDetails && store.hasCharges && (
            <p>
              <span>Amount paid</span>
              <strong>
                {store.hasUnrecordedPayment &&
                store.recordedAmountPaidCents === 0
                  ? 'Not recorded'
                  : formatCurrency(store.amountPaidCents)}
              </strong>
            </p>
          )}
          <p>
            <span>Remaining balance</span>
            <strong>{formatCurrency(store.remainingBalanceCents)}</strong>
          </p>
          <p>
            <span>Payment status</span>
            <strong className={`balance-status ${paymentStatusClass}`}>
              {paymentStatus}
            </strong>
          </p>
          <p>
            <span>Delivery status</span>
            <strong>{store.deliverySummary}</strong>
          </p>
        </div>
        {showPaymentDetails && (
          <label className="mark-paid-control">
            <input
              type="checkbox"
              checked={false}
              onChange={(event) => {
                if (event.target.checked) {
                  handleMarkFullyPaid(store.id)
                }
              }}
            />
            <span>Mark as Fully Paid</span>
          </label>
        )}
      </li>
    )
  }

  return (
    <>
      <SiteNav active="business" />
      <main className="app-shell">
      <header className="page-header">
        <p className="eyebrow">DELIVERY BUSINESS APP</p>
        <h1>Business portal</h1>
        <p className="page-description">
          Manage your stores, deliveries, payments, and retailer orders.
        </p>
      </header>

      {user.role === 'Manager' ? (
        <>
      <details className="manager-accordion">
        <summary className="manager-accordion-summary">
          <div className="manager-accordion-title">
            <p className="eyebrow">RETAILER ORDERS</p>
            <h2 id="orders-heading">Order Management</h2>
          </div>
          <span className="accordion-counts">
            {orders.length} total · {pendingOrderCount} pending
          </span>
        </summary>
        <section className="order-list business-order-list" aria-labelledby="orders-heading">

          {orders.length === 0 ? (
            <p className="empty-message">Retailer orders will appear here when submitted.</p>
          ) : (
            <ul className="order-items">
              {[...orders].reverse().map((order) => {
                const assignment = getOrderAssignment(order.id)
                const orderItems = order.items || [{
                  productName: order.productName,
                  quantity: order.quantity,
                }]
                return (
                <li className="manager-record-item" key={order.id}>
                  <details className="manager-record">
                    <summary className="manager-record-summary">
                      <div>
                        <h3>{order.storeName}</h3>
                        <p>{order.storeAddress}</p>
                      </div>
                      <span className={`order-status is-${order.status.toLowerCase().replaceAll(' ', '-')}`}>
                        {order.status}
                      </span>
                      <span className="record-summary-meta">
                        {orderItems.length} {orderItems.length === 1 ? 'product' : 'products'}
                      </span>
                    </summary>
                    <div className="manager-record-content">
                  <dl className="order-details">
                    <div><dt>Contact</dt><dd>{order.contact}</dd></div>
                    <div><dt>Submitted</dt><dd>{formatDate(order.submittedAt)}</dd></div>
                    {assignment && (
                      <>
                        <div><dt>Assignment</dt><dd>{assignment.status}</dd></div>
                        <div><dt>Scheduled</dt><dd>{formatDate(assignment.scheduledAt)}</dd></div>
                        <div><dt>Priority</dt><dd>{assignment.priority}</dd></div>
                      </>
                    )}
                    {order.notes && <div><dt>Notes</dt><dd>{order.notes}</dd></div>}
                  </dl>
                  <ul className="order-product-list">
                    {orderItems.map((item, index) => (
                      <li key={`${order.id}-${index}`}>
                        <span>{item.productName}</span>
                        <strong>{item.quantity} {item.unit || 'units'}</strong>
                      </li>
                    ))}
                  </ul>
                  {(order.status === 'Accepted' || assignment) ? (
                    <form
                      className="order-assignment-form"
                      onSubmit={(event) => handleAssignOrder(event, order)}
                    >
                      <label>
                        Assign employee ID
                        <select
                          name="assignedEmployeeId"
                          defaultValue={assignment?.assignedEmployeeId || ''}
                          required
                        >
                          <option value="">Select employee</option>
                          {deliveryWorkers.map((employee) => (
                            <option key={employee.employeeId} value={employee.employeeId}>
                              {employee.employeeId} · {employee.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Delivery date and time
                        <input
                          name="scheduledAt"
                          type="datetime-local"
                          defaultValue={formatDateTimeInput(assignment?.scheduledAt)}
                          required
                        />
                      </label>
                      <label>
                        Priority
                        <select name="priority" defaultValue={assignment?.priority || 'Normal'}>
                          <option>Normal</option>
                          <option>Urgent</option>
                        </select>
                      </label>
                      <label className="assignment-instructions-field">
                        Delivery instructions
                        <textarea
                          name="instructions"
                          rows="2"
                          defaultValue={assignment?.instructions || ''}
                        />
                      </label>
                      <button type="submit">
                        {assignment ? 'Save assignment' : 'Assign delivery'}
                      </button>
                    </form>
                  ) : (
                    <p className="employee-security-note">
                      Accept this order before assigning a delivery.
                    </p>
                  )}
                  <label className="order-status-control" htmlFor={`order-status-${order.id}`}>
                    Update status
                    <select
                      id={`order-status-${order.id}`}
                      value={order.status}
                      onChange={(event) =>
                        handleUpdateOrderStatus(order, event.target.value)
                      }
                    >
                      <option>Pending</option>
                      <option>Accepted</option>
                      <option>Out for Delivery</option>
                      <option>Delivered</option>
                      <option>Unable to Deliver</option>
                      <option>Cancelled</option>
                    </select>
                  </label>
                    </div>
                  </details>
                </li>
                )
              })}
            </ul>
          )}
        </section>
      </details>

      <details className="manager-accordion">
        <summary className="manager-accordion-summary">
          <div className="manager-accordion-title">
            <p className="eyebrow">STORE DIRECTORY</p>
            <h2>Stores &amp; follow-ups</h2>
          </div>
          <span className="accordion-counts">
            {stores.length} stores · {overdueFollowUpCount} reminders due
          </span>
        </summary>
      <section className="store-layout" aria-label="Manage stores">
        <form className="store-form" onSubmit={handleSubmit}>
          <div className="section-heading">
            <p className="eyebrow">GET STARTED</p>
            <h2>Add a store</h2>
          </div>

          <label htmlFor="store-name">Store name</label>
          <input
            id="store-name"
            name="storeName"
            type="text"
            placeholder="Example: Green Market"
            value={storeName}
            onChange={(event) => setStoreName(event.target.value)}
            required
          />

          <label htmlFor="store-address">Address</label>
          <input
            id="store-address"
            name="storeAddress"
            type="text"
            placeholder="Example: 123 Main Street"
            value={storeAddress}
            onChange={(event) => setStoreAddress(event.target.value)}
            required
          />

          <label htmlFor="store-contact">Store contact information</label>
          <input
            id="store-contact"
            name="storeContact"
            type="text"
            placeholder="Phone or email (optional)"
            value={storeContact}
            onChange={(event) => setStoreContact(event.target.value)}
          />

          {formError && (
            <p className="form-error" role="alert">
              {formError}
            </p>
          )}

          <button type="submit">Add store</button>
        </form>

        <section className="store-list" aria-labelledby="store-list-heading">
          <div className="list-heading">
            <div className="section-heading">
              <p className="eyebrow">YOUR DIRECTORY</p>
              <h2 id="store-list-heading">Stores</h2>
            </div>
            <span className="store-count" aria-label={`${stores.length} stores`}>
              {stores.length}
            </span>
          </div>

          {stores.length === 0 ? (
            <p className="empty-message">
              No stores yet. Add your first store using the form.
            </p>
          ) : (
            <ul className="store-items">
              {stores.map((store, index) => {
                const followUp = getFollowUp(store)
                const reminderComplete =
                  store.followUpCompletedAt &&
                  new Date(store.followUpCompletedAt) >=
                    new Date(store.lastDeliveryDate)
                return (
                  <li className="store-item" key={`${store.name}-${index}`}>
                    <h3>{store.name}</h3>
                    <p>{store.address}</p>
                    <p>{store.contact || 'No contact information recorded'}</p>
                    <p className="store-last-delivery">
                      Last delivery: {store.lastDeliveryDate ? formatDate(store.lastDeliveryDate) : 'Not recorded'}
                    </p>
                    <p className={followUp.isDue ? 'follow-up-due' : 'follow-up-status'}>
                      {followUp.dueDate
                        ? `30-day follow-up: ${formatDate(followUp.dueDate)}`
                        : '30-day follow-up starts after delivery'}
                      {reminderComplete ? ' · Reminder complete' : followUp.isDue ? ' · Reminder due' : ''}
                    </p>
                    {followUp.isDue && !reminderComplete && (
                      <button
                        className="follow-up-button"
                        type="button"
                        onClick={() => handleMarkFollowUpComplete(store.id)}
                      >
                        Mark reminder complete
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </section>
      </details>

      <details className="manager-accordion">
        <summary className="manager-accordion-summary">
          <div className="manager-accordion-title">
            <p className="eyebrow">DAILY WORK</p>
            <h2>Delivery assignments</h2>
          </div>
          <span className="accordion-counts">
            {assignedDeliveryCount} assigned · {pendingDeliveries.length} active · {completedDeliveries.length} completed
          </span>
        </summary>
      <section className="delivery-section" aria-label="Track deliveries">
        <form className="delivery-form" onSubmit={handleAddDelivery}>
          <div className="section-heading">
            <p className="eyebrow">DAILY WORK</p>
            <h2>Add a delivery</h2>
          </div>

          <label htmlFor="delivery-store">Choose a store</label>
          <select
            id="delivery-store"
            name="deliveryStore"
            value={selectedStoreId}
            onChange={(event) => {
              setSelectedStoreId(event.target.value)
              setDeliveryError('')
            }}
            disabled={stores.length === 0}
            required
          >
            <option value="">
              {stores.length === 0 ? 'Add a store first' : 'Select a store'}
            </option>
            {stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name} — {store.address}
              </option>
            ))}
          </select>

          <label htmlFor="delivery-assignee">Assign to employee</label>
          <select
            id="delivery-assignee"
            value={deliveryEmployeeId}
            onChange={(event) => setDeliveryEmployeeId(event.target.value)}
            required
          >
            <option value="">Unassigned</option>
            {deliveryWorkers.map((employee) => (
              <option key={employee.employeeId} value={employee.employeeId}>
                {employee.name} · {employee.employeeId}
              </option>
            ))}
          </select>

          <label htmlFor="delivery-type">Task type</label>
          <select
            id="delivery-type"
            value={deliveryType}
            onChange={(event) => setDeliveryType(event.target.value)}
          >
            <option>Store visit</option>
            <option>Follow-up</option>
          </select>

          <label htmlFor="delivery-scheduled-at">Delivery date and time</label>
          <input
            id="delivery-scheduled-at"
            type="datetime-local"
            value={deliveryScheduledAt}
            onChange={(event) => setDeliveryScheduledAt(event.target.value)}
            required
          />

          <label htmlFor="delivery-priority">Priority</label>
          <select
            id="delivery-priority"
            value={deliveryPriority}
            onChange={(event) => setDeliveryPriority(event.target.value)}
          >
            <option>Normal</option>
            <option>Urgent</option>
          </select>

          <label htmlFor="delivery-instructions">Delivery instructions</label>
          <textarea
            id="delivery-instructions"
            rows="2"
            value={deliveryInstructions}
            onChange={(event) => setDeliveryInstructions(event.target.value)}
          />

          {deliveryError && (
            <p className="form-error" role="alert">
              {deliveryError}
            </p>
          )}

          <button type="submit" disabled={stores.length === 0}>
            Add delivery
          </button>
        </form>

        <div className="delivery-status-grid">
          <section className="delivery-list" aria-labelledby="pending-heading">
            <div className="list-heading">
              <div className="section-heading">
                <p className="eyebrow">TO DO</p>
                <h2 id="pending-heading">Pending</h2>
              </div>
              <span
                className="store-count"
                aria-label={`${pendingDeliveries.length} pending deliveries`}
              >
                {pendingDeliveries.length}
              </span>
            </div>

            {pendingDeliveries.length === 0 ? (
              <p className="empty-message">No pending deliveries.</p>
            ) : (
              <ul className="delivery-items">
                {pendingDeliveries.map((delivery) => {
                  const linkedOrder = orders.find(
                    (order) => order.id === delivery.orderId,
                  )
                  const store =
                    stores.find((item) => item.id === delivery.storeId) ||
                    (linkedOrder
                      ? { name: linkedOrder.storeName, address: linkedOrder.storeAddress }
                      : null)

                  return (
                    <li className="manager-record-item" key={delivery.id}>
                      <details className="manager-record">
                        <summary className="manager-record-summary">
                          <div>
                            <h3>{store?.name || 'Unlinked delivery task'}</h3>
                            <p>{store?.address || 'No store address recorded'}</p>
                          </div>
                          <span className="delivery-status-label">{delivery.status || 'Pending'}</span>
                          <span className="record-summary-meta">
                            {delivery.priority || 'Normal'} · {delivery.scheduledAt ? formatDate(delivery.scheduledAt) : 'Not scheduled'}
                          </span>
                        </summary>
                        <div className="manager-record-content">
                      <p>{delivery.type || 'Store visit'}{linkedOrder ? ' · Customer order' : ''}</p>
                      <label className="delivery-assignee-control">
                        Assign to
                        <select
                          value={delivery.assignedEmployeeId || ''}
                          onChange={(event) =>
                            handleAssignDelivery(delivery.id, event.target.value)
                          }
                        >
                          <option value="">Unassigned</option>
                          {deliveryWorkers.map((employee) => (
                            <option key={employee.employeeId} value={employee.employeeId}>
                              {employee.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <p className={delivery.priority === 'Urgent' ? 'assignment-urgent' : 'assignment-priority'}>
                        {delivery.priority || 'Normal'} priority
                        {delivery.scheduledAt ? ` · ${formatDate(delivery.scheduledAt)}` : ' · Not scheduled'}
                      </p>
                      {delivery.instructions && <p>Instructions: {delivery.instructions}</p>}
                      {linkedOrder && (
                        <ul className="order-product-list">
                          {(linkedOrder.items || [{
                            productName: linkedOrder.productName,
                            quantity: linkedOrder.quantity,
                          }]).map((item, index) => (
                            <li key={`${linkedOrder.id}-${index}`}>
                              <span>{item.productName}</span>
                              <strong>{item.quantity} {item.unit || 'units'}</strong>
                            </li>
                          ))}
                        </ul>
                      )}
                      <label className="delivery-assignee-control">
                        Schedule
                        <input
                          type="datetime-local"
                          value={formatDateTimeInput(delivery.scheduledAt)}
                          onChange={(event) =>
                            handleUpdateDelivery(delivery.id, { scheduledAt: event.target.value })
                          }
                        />
                      </label>
                      <label className="delivery-assignee-control">
                        Priority
                        <select
                          value={delivery.priority || 'Normal'}
                          onChange={(event) =>
                            handleUpdateDelivery(delivery.id, { priority: event.target.value })
                          }
                        >
                          <option>Normal</option>
                          <option>Urgent</option>
                        </select>
                      </label>
                      <label className="delivery-assignee-control">
                        Instructions
                        <textarea
                          rows="2"
                          value={delivery.instructions || ''}
                          onChange={(event) =>
                            handleUpdateDelivery(delivery.id, { instructions: event.target.value })
                          }
                        />
                      </label>
                      {delivery.workerNotes && <p>Worker notes: {delivery.workerNotes}</p>}
                      <label className="delivery-assignee-control">
                        Delivery status
                        <select
                          value={delivery.status === 'pending' ? 'Assigned' : delivery.status}
                          onChange={(event) =>
                            handleUpdateDelivery(delivery.id, { status: event.target.value })
                          }
                        >
                          <option>Assigned</option>
                          <option>Out for Delivery</option>
                          <option>Delivered</option>
                          <option>Unable to Deliver</option>
                        </select>
                      </label>
                      {store?.id && (
                        <p className="delivery-balance">
                          Remaining balance: {formatCurrency(balances[store.id] || 0)}
                        </p>
                      )}
                        </div>
                      </details>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <section
            className="delivery-list"
            aria-labelledby="completed-heading"
          >
            <div className="list-heading">
              <div className="section-heading">
                <p className="eyebrow">DONE</p>
                <h2 id="completed-heading">Completed</h2>
              </div>
              <span
                className="store-count"
                aria-label={`${completedDeliveries.length} completed deliveries`}
              >
                {completedDeliveries.length}
              </span>
            </div>

            {completedDeliveries.length === 0 ? (
              <p className="empty-message">No completed deliveries yet.</p>
            ) : (
              <ul className="delivery-items">
                {completedDeliveries.map((delivery) => {
                  const linkedOrder = orders.find(
                    (order) => order.id === delivery.orderId,
                  )
                  const store =
                    stores.find((item) => item.id === delivery.storeId) ||
                    (linkedOrder
                      ? { name: linkedOrder.storeName, address: linkedOrder.storeAddress }
                      : null)

                  return (
                    <li className="manager-record-item" key={delivery.id}>
                      <details className="manager-record">
                        <summary className="manager-record-summary">
                          <div>
                            <h3>{store?.name || 'Unlinked delivery task'}</h3>
                            <p>{store?.address || 'No store address recorded'}</p>
                          </div>
                          <span className="completed-label">{delivery.status || 'Completed'}</span>
                          <span className="record-summary-meta">
                            {delivery.priority || 'Normal'} · {delivery.scheduledAt ? formatDate(delivery.scheduledAt) : 'Not scheduled'}
                          </span>
                        </summary>
                        <div className="manager-record-content">
                      <p>{delivery.type || 'Store visit'} · {delivery.priority || 'Normal'} priority</p>
                      <p>{delivery.scheduledAt ? formatDate(delivery.scheduledAt) : 'Not scheduled'}</p>
                      {delivery.instructions && <p>Instructions: {delivery.instructions}</p>}
                      {delivery.workerNotes && <p>Worker notes: {delivery.workerNotes}</p>}
                      <label className="delivery-assignee-control">
                        Assigned to
                        <select
                          value={delivery.assignedEmployeeId || ''}
                          onChange={(event) =>
                            handleAssignDelivery(delivery.id, event.target.value)
                          }
                        >
                          <option value="">Unassigned</option>
                          {deliveryWorkers.map((employee) => (
                            <option key={employee.employeeId} value={employee.employeeId}>
                              {employee.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="delivery-assignee-control">
                        Schedule
                        <input
                          type="datetime-local"
                          value={formatDateTimeInput(delivery.scheduledAt)}
                          onChange={(event) =>
                            handleUpdateDelivery(delivery.id, { scheduledAt: event.target.value })
                          }
                        />
                      </label>
                      <label className="delivery-assignee-control">
                        Priority
                        <select
                          value={delivery.priority || 'Normal'}
                          onChange={(event) =>
                            handleUpdateDelivery(delivery.id, { priority: event.target.value })
                          }
                        >
                          <option>Normal</option>
                          <option>Urgent</option>
                        </select>
                      </label>
                      <label className="delivery-assignee-control">
                        Instructions
                        <textarea
                          rows="2"
                          value={delivery.instructions || ''}
                          onChange={(event) =>
                            handleUpdateDelivery(delivery.id, { instructions: event.target.value })
                          }
                        />
                      </label>
                      {store?.id && (
                        <p className="delivery-balance">
                          Remaining balance: {formatCurrency(balances[store.id] || 0)}
                        </p>
                      )}
                        </div>
                      </details>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>
      </section>
      </details>

      <details className="manager-accordion">
        <summary className="manager-accordion-summary">
          <div className="manager-accordion-title">
            <p className="eyebrow">TEAM ROUTES</p>
            <h2>Employee delivery workload</h2>
          </div>
          <span className="accordion-counts">{deliveryWorkers.length} employees</span>
        </summary>
      <section className="employee-workload" aria-labelledby="employee-workload-heading">
        <div className="section-heading">
          <p className="eyebrow">TEAM ROUTES</p>
          <h2 id="employee-workload-heading">Employee delivery workload</h2>
        </div>
        {employeeWorkloads.length === 0 ? (
          <p className="empty-message">Add delivery workers to assign and track deliveries.</p>
        ) : (
          <ul className="workload-list">
            {employeeWorkloads.map((employee) => (
              <li key={employee.employeeId}>
                <div>
                  <strong>{employee.name}</strong>
                  <span>{employee.employeeId}</span>
                </div>
                <dl>
                  <div><dt>Assigned</dt><dd>{employee.assigned}</dd></div>
                  <div><dt>In progress</dt><dd>{employee.inProgress}</dd></div>
                  <div><dt>Completed</dt><dd>{employee.completed}</dd></div>
                </dl>
              </li>
            ))}
          </ul>
        )}
      </section>
      </details>

      <details className="manager-accordion">
        <summary className="manager-accordion-summary">
          <div className="manager-accordion-title">
            <p className="eyebrow">PAYMENT TRACKING</p>
            <h2>Payments &amp; balances</h2>
          </div>
          <span className="accordion-counts">
            {payments.length} payment records · {formatCurrency(totalOutstandingCents)} outstanding
          </span>
        </summary>
      <section className="payment-section" aria-label="Track store payments">
        <form
          className="payment-form payment-entry-form"
          onSubmit={handleRecordAmounts}
          onChange={() => setManagerPaymentSubmitted(false)}
        >
          <div className="section-heading">
            <p className="eyebrow">PAYMENT TRACKING</p>
            <h2>Record store amounts</h2>
          </div>

          <div className="payment-field">
            <label htmlFor="owed-store">Choose a store</label>
            <select
              id="owed-store"
              name="owedStore"
              value={owedStoreId}
              onChange={(event) => {
                setOwedStoreId(event.target.value)
                setPaymentEntryError('')
              }}
              disabled={stores.length === 0}
              required
            >
              <option value="">
                {stores.length === 0 ? 'Add a store first' : 'Select a store'}
              </option>
              {stores.map((store) => (
                <option key={store.id} value={store.id}>
                  {store.name} — {formatCurrency(balances[store.id] || 0)} owed
                </option>
              ))}
            </select>
            <p className="payment-field-help">
              Current outstanding balance: {formatCurrency(selectedPaymentBalanceCents)}
            </p>
          </div>

          <div className="payment-field">
            <label htmlFor="manager-payment-method">Payment Method</label>
            <select
              id="manager-payment-method"
              value={managerPaymentMethod}
              onChange={(event) => setManagerPaymentMethod(event.target.value)}
            >
              <option>Cash</option>
              <option>Check</option>
              <option>Bank Transfer</option>
              <option>Other</option>
            </select>
          </div>

          <div className="payment-field">
            <label htmlFor="manager-payment-notes">Payment Notes</label>
            <textarea
              id="manager-payment-notes"
              rows="2"
              value={managerPaymentNotes}
              onChange={(event) => setManagerPaymentNotes(event.target.value)}
            />
          </div>

          <div className="payment-amount-fields">
            <div className="payment-field">
              <label htmlFor="owed-amount">Amount Owed (USD)</label>
              <input
                id="owed-amount"
                name="owedAmount"
                type="number"
                min="0"
                step="0.01"
                placeholder="Leave blank if none"
                value={owedAmount}
                onChange={(event) => setOwedAmount(event.target.value)}
              />
            </div>
            <div className="payment-field">
              <label htmlFor="collected-amount">
                Payment Collected (USD)
              </label>
              <input
                id="collected-amount"
                name="collectedAmount"
                type="number"
                min="0"
                step="0.01"
                placeholder="Leave blank if none"
                value={collectedAmount}
                onChange={(event) => setCollectedAmount(event.target.value)}
              />
            </div>
          </div>

          <label className="fully-paid-entry-control">
            <input
              type="checkbox"
              checked={isFullyPaidEntry}
              onChange={(event) => {
                if (
                  event.target.checked &&
                  (owedAmount.trim() !== '' || collectedAmount.trim() !== '')
                ) {
                  setPaymentEntryError(
                    'Clear Amount Owed and Payment Collected before using the fully paid option.',
                  )
                  return
                }
                setIsFullyPaidEntry(event.target.checked)
                setPaymentEntryError('')
              }}
            />
            <span>Store has fully paid</span>
          </label>

          {isFullyPaidEntry && (
            <div className="payment-field">
              <label htmlFor="total-collected-amount">
                Total Amount Collected (USD)
              </label>
              <input
                id="total-collected-amount"
                name="totalCollectedAmount"
                type="number"
                min="0"
                step="0.01"
                placeholder={
                  selectedPaymentBalanceCents > 0
                    ? `Optional; remaining balance is ${formatCurrency(selectedPaymentBalanceCents)}`
                    : 'Optional; leave blank if not recorded'
                }
                value={totalCollectedAmount}
                onChange={(event) =>
                  setTotalCollectedAmount(event.target.value)
                }
              />
              {selectedPaymentBalanceCents > 0 && (
                <p className="payment-field-help">
                  Saving requires confirmation and records the full remaining
                  balance as collected.
                </p>
              )}
            </div>
          )}

          {paymentEntryError && (
            <p className="form-error" role="alert">
              {paymentEntryError}
            </p>
          )}

          <button type="submit" disabled={stores.length === 0 || managerPaymentSubmitted}>
            Save amounts
          </button>
        </form>

        <div className="payment-results-grid">
          <section className="payment-list" aria-labelledby="balances-heading">
            <div className="list-heading">
              <div className="section-heading">
                <p className="eyebrow">ACCOUNT STATUS</p>
                <h2 id="balances-heading">Store balances</h2>
              </div>
              <span
                className="store-count"
                aria-label={`${stores.length} stores`}
              >
                {stores.length}
              </span>
            </div>

            {stores.length === 0 ? (
              <p className="empty-message">
                Add a store to start tracking balances.
              </p>
            ) : (
              <div className="balance-groups">
                <div className="balance-summary-cards">
                  <div className="balance-summary-card is-outstanding">
                    <span>Still Owe</span>
                    <strong>{stillOweStores.length}</strong>
                    <p>{formatCurrency(totalOutstandingCents)} outstanding</p>
                  </div>
                  <div className="balance-summary-card is-paid">
                    <span>Fully Paid</span>
                    <strong>{fullyPaidStores.length}</strong>
                    <p>
                      {fullyPaidStores.length === 1 ? 'store' : 'stores'} fully
                      paid
                    </p>
                  </div>
                </div>

                <section
                  className="balance-group"
                  aria-labelledby="still-owe-heading"
                >
                  <div className="balance-group-heading">
                    <h3 id="still-owe-heading">Still Owe Stores</h3>
                    <span>{stillOweStores.length}</span>
                  </div>
                  {stillOweStores.length === 0 ? (
                    <p className="group-empty-message">
                      No stores currently owe money.
                    </p>
                  ) : (
                    <ul className="balance-items">
                      {stillOweStores.map((store) =>
                        renderBalanceStore(store, true),
                      )}
                    </ul>
                  )}
                </section>

                <section
                  className="balance-group fully-paid-group"
                  aria-labelledby="fully-paid-heading"
                >
                  <div className="balance-group-heading">
                    <h3 id="fully-paid-heading">Fully Paid Stores</h3>
                    <span>{fullyPaidStores.length}</span>
                  </div>
                  {fullyPaidStores.length === 0 ? (
                    <p className="group-empty-message">
                      No stores with recorded charges are fully paid yet.
                    </p>
                  ) : (
                    <ul className="balance-items">
                      {fullyPaidStores.map((store) =>
                        renderBalanceStore(store, false),
                      )}
                    </ul>
                  )}
                </section>

                <section
                  className="balance-group"
                  aria-labelledby="no-balance-heading"
                >
                  <div className="balance-group-heading">
                    <h3 id="no-balance-heading">No Balance Recorded</h3>
                    <span>{noBalanceStores.length}</span>
                  </div>
                  {noBalanceStores.length === 0 ? (
                    <p className="group-empty-message">
                      Every store has a recorded charge.
                    </p>
                  ) : (
                    <ul className="balance-items">
                      {noBalanceStores.map((store) =>
                        renderBalanceStore(store, false),
                      )}
                    </ul>
                  )}
                </section>
              </div>
            )}
          </section>

          <section className="payment-list" aria-labelledby="collected-heading">
            <div className="list-heading">
              <div className="section-heading">
                <p className="eyebrow">PAYMENT HISTORY</p>
                <h2 id="collected-heading">Money collected &amp; payment history</h2>
              </div>
              <span
                className="store-count"
                aria-label={`${filteredPayments.length} payments`}
              >
                {filteredPayments.length}
              </span>
            </div>

            <div className="payment-filter-grid">
              <label>
                Employee
                <select
                  value={paymentEmployeeFilter}
                  onChange={(event) => setPaymentEmployeeFilter(event.target.value)}
                >
                  <option value="">All employees</option>
                  {employees.map((employee) => (
                    <option key={employee.employeeId} value={employee.employeeId}>
                      {employee.name} · {employee.employeeId}
                    </option>
                  ))}
                  <option value="legacy">Legacy records</option>
                </select>
              </label>
              <label>
                Store
                <select
                  value={paymentStoreFilter}
                  onChange={(event) => setPaymentStoreFilter(event.target.value)}
                >
                  <option value="">All stores</option>
                  {stores.map((store) => (
                    <option key={store.id} value={store.id}>{store.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Date
                <input
                  type="date"
                  value={paymentDateFilter}
                  onChange={(event) => setPaymentDateFilter(event.target.value)}
                />
              </label>
            </div>

            <p className="payment-filter-total">
              Filtered collected total: <strong>{formatCurrency(filteredCollectedCents)}</strong>
            </p>

            <div className="payment-employee-totals">
              {employeePaymentTotals.map((employee) => (
                <div className="payment-employee-total" key={employee.employeeId}>
                  <span>{employee.name}</span>
                  <strong>{formatCurrency(employee.collectedCents)}</strong>
                </div>
              ))}
            </div>

            {filteredPayments.length === 0 ? (
              <p className="empty-message">No payments recorded yet.</p>
            ) : (
              <ul className="balance-items">
                {[...filteredPayments].reverse().map((payment) => {
                  const store = stores.find(
                    (item) => item.id === payment.storeId,
                  )

                  return (
                    <li className="balance-item" key={payment.id}>
                      <div className="balance-store">
                        <h3>{store?.name || payment.storeName || 'Unlinked order'}</h3>
                        <p>Payment recorded</p>
                      </div>
                      <strong className="payment-amount">
                        {payment.amountCents === null
                          ? 'Not recorded'
                          : formatCurrency(payment.amountCents)}
                      </strong>
                      <dl className="payment-audit-details">
                        <div>
                          <dt>Employee</dt>
                          <dd>{payment.recordedByName || 'Legacy record'}</dd>
                        </div>
                        <div>
                          <dt>Employee ID</dt>
                          <dd>{payment.recordedByEmployeeId || 'Not recorded'}</dd>
                        </div>
                        <div>
                          <dt>Method</dt>
                          <dd>{payment.paymentMethod || 'Not recorded'}</dd>
                        </div>
                        <div>
                          <dt>Date &amp; time</dt>
                          <dd>{payment.recordedAt ? formatDate(payment.recordedAt) : 'Not recorded'}</dd>
                        </div>
                        {payment.notes && (
                          <div>
                            <dt>Notes</dt>
                            <dd>{payment.notes}</dd>
                          </div>
                        )}
                      </dl>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>
      </section>
      </details>
      <details className="manager-accordion">
        <summary className="manager-accordion-summary">
          <div className="manager-accordion-title">
            <p className="eyebrow">TEAM ACCESS</p>
            <h2>Employee accounts</h2>
          </div>
          <span className="accordion-counts">{employees.length} employees</span>
        </summary>
        <EmployeeManagement />
      </details>
        </>
      ) : (
        <DeliveryWorkerDashboard
          user={user}
          stores={stores}
          balances={balances}
          deliveries={deliveries}
          onUpdateDelivery={handleUpdateDelivery}
          onRecordStoreAmounts={handleWorkerStoreAmounts}
        />
      )}
      </main>
    </>
  )
}

export default BusinessPortal
