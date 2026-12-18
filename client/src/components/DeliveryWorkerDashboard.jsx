import { useState } from 'react'
import { useOrders } from '../context/useOrders.js'

function formatCurrency(amountCents) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amountCents / 100)
}

function formatScheduledDate(value) {
  if (!value) return 'Not scheduled'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Not scheduled'
    : new Intl.DateTimeFormat('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date)
}

function DeliveryWorkerDashboard({
  user,
  stores,
  balances,
  deliveries,
  onUpdateDelivery,
  onRecordStoreAmounts,
}) {
  const { orders } = useOrders()
  const [paymentForm, setPaymentForm] = useState({
    storeId: '',
    amountOwed: '',
    amountCollected: '',
    settleBalance: false,
    paymentMethod: 'Cash',
    notes: '',
  })
  const [paymentMessage, setPaymentMessage] = useState('')
  const [paymentError, setPaymentError] = useState('')
  const [paymentSubmitted, setPaymentSubmitted] = useState(false)
  const assignedDeliveries = deliveries.filter(
    (delivery) => delivery.assignedEmployeeId === user.employeeId,
  )
  const activeDeliveryStatuses = new Set([
    'Assigned',
    'Out for Delivery',
    'Unable to Deliver',
    'pending',
  ])
  const deliveredStatuses = new Set(['Delivered', 'completed'])
  const currentlyAssignedStoreIds = new Set(
    assignedDeliveries
      .filter((delivery) => activeDeliveryStatuses.has(delivery.status || 'Assigned'))
      .map((delivery) => delivery.storeId)
      .filter(Boolean),
  )
  const previouslyDeliveredStoreIds = new Set(
    assignedDeliveries
      .filter((delivery) => deliveredStatuses.has(delivery.status))
      .map((delivery) => delivery.storeId)
      .filter((storeId) => storeId && !currentlyAssignedStoreIds.has(storeId)),
  )
  const currentlyAssignedStores = stores.filter((store) =>
    currentlyAssignedStoreIds.has(store.id),
  )
  const previouslyDeliveredStores = stores.filter((store) =>
    previouslyDeliveredStoreIds.has(store.id),
  )
  const assignedStoreIds = new Set([
    ...currentlyAssignedStoreIds,
    ...previouslyDeliveredStoreIds,
  ])
  const assignedStores = stores.filter((store) => assignedStoreIds.has(store.id))
  const selectedStore = assignedStores.find(
    (store) => String(store.id) === paymentForm.storeId,
  )
  const selectedStoreBalance = selectedStore ? balances[selectedStore.id] || 0 : 0

  function getAssignmentStatus(delivery) {
    if (delivery.status === 'pending') return 'Assigned'
    if (delivery.status === 'completed') return 'Delivered'
    return delivery.status || 'Assigned'
  }

  function handleRecordStoreAmounts(event) {
    event.preventDefault()
    if (paymentSubmitted) return

    const storeId = Number(paymentForm.storeId)
    const hasAmountOwed = paymentForm.amountOwed.trim() !== ''
    const hasAmountCollected = paymentForm.amountCollected.trim() !== ''
    const amountOwedCents = hasAmountOwed
      ? Math.round(Number(paymentForm.amountOwed) * 100)
      : 0
    const amountCollectedCents = hasAmountCollected
      ? Math.round(Number(paymentForm.amountCollected) * 100)
      : 0

    if (!assignedStores.some((store) => store.id === storeId)) {
      setPaymentError('Choose a store assigned to you.')
      return
    }
    if (
      (hasAmountOwed && (!Number.isFinite(amountOwedCents) || amountOwedCents < 0)) ||
      (hasAmountCollected && (!Number.isFinite(amountCollectedCents) || amountCollectedCents < 0))
    ) {
      setPaymentError('Enter valid amounts of zero or more.')
      return
    }
    if (paymentForm.settleBalance && selectedStoreBalance <= 0) {
      setPaymentError('This store has no outstanding balance to settle.')
      return
    }
    if (paymentForm.settleBalance && hasAmountOwed) {
      setPaymentError('Record a new amount owed separately from settling the current balance.')
      return
    }
    if (!paymentForm.settleBalance && !hasAmountOwed && !hasAmountCollected) {
      setPaymentError('Enter an amount owed, a payment collected, or settle the outstanding balance.')
      return
    }

    const recorded = onRecordStoreAmounts({
      storeId,
      owedAmountCents: amountOwedCents,
      collectedAmountCents: amountCollectedCents,
      settleBalance: paymentForm.settleBalance,
      paymentMethod: paymentForm.paymentMethod,
      notes: paymentForm.notes,
    })
    if (!recorded) {
      setPaymentError('Unable to record amounts for that store.')
      return
    }
    setPaymentSubmitted(true)
    setPaymentMessage('Store amounts recorded.')
    setPaymentError('')
    setPaymentForm({
      storeId: paymentForm.storeId,
      amountOwed: '',
      amountCollected: '',
      settleBalance: false,
      paymentMethod: 'Cash',
      notes: '',
    })
  }

  return (
    <>
      <section className="worker-section" aria-labelledby="my-deliveries-heading">
      <div className="list-heading">
        <div className="section-heading">
          <p className="eyebrow">YOUR ROUTE</p>
          <h2 id="my-deliveries-heading">My Deliveries</h2>
        </div>
        <span className="store-count" aria-label={`${assignedDeliveries.length} assigned deliveries`}>
          {assignedDeliveries.length}
        </span>
      </div>
      {assignedDeliveries.length === 0 ? (
        <p className="empty-message">No deliveries or tasks are assigned to you.</p>
      ) : (
        <ul className="worker-delivery-items">
          {assignedDeliveries.map((delivery) => {
            const order = orders.find((item) => item.id === delivery.orderId)
            const store =
              stores.find((item) => item.id === delivery.storeId) ||
              (order
                ? {
                    name: order.storeName,
                    address: order.storeAddress,
                    contact: order.contact,
                  }
                : null)
            const status = getAssignmentStatus(delivery)

            return (
              <li className="worker-delivery-item" key={delivery.id}>
                <div className="order-item-heading">
                  <div>
                    <p className="eyebrow">{delivery.type || 'Store visit'}</p>
                    <h3>{store?.name || 'Store details unavailable'}</h3>
                    <p>{store?.address || 'No address recorded'}</p>
                    <p className="worker-contact">
                      Contact: {store?.contact || 'Not provided'}
                    </p>
                  </div>
                  <span className={`order-status is-${status.toLowerCase().replaceAll(' ', '-')}`}>
                    {status}
                  </span>
                </div>
                <p className={delivery.priority === 'Urgent' ? 'assignment-urgent' : 'assignment-priority'}>
                  {delivery.priority || 'Normal'} priority · {formatScheduledDate(delivery.scheduledAt)}
                </p>
                {order && (
                  <ul className="order-product-list">
                    {(order.items || [{
                      productName: order.productName,
                      quantity: order.quantity,
                    }]).map((item, index) => (
                      <li key={`${order.id}-${index}`}>
                        <span>{item.productName}</span>
                        <strong>{item.quantity} {item.unit || 'units'}</strong>
                      </li>
                    ))}
                  </ul>
                )}
                {delivery.instructions && (
                  <p className="worker-notes">Instructions: {delivery.instructions}</p>
                )}
                <label className="worker-field">
                  Delivery notes
                  <textarea
                    rows="2"
                    value={delivery.workerNotes || ''}
                    onChange={(event) =>
                      onUpdateDelivery(delivery.id, { workerNotes: event.target.value })
                    }
                    placeholder="Add an update for the manager"
                  />
                </label>
                <label className="worker-field">
                  Delivery status
                  <select
                    value={status}
                    onChange={(event) =>
                      onUpdateDelivery(delivery.id, { status: event.target.value })
                    }
                  >
                    <option>Assigned</option>
                    <option>Out for Delivery</option>
                    <option>Delivered</option>
                    <option>Unable to Deliver</option>
                  </select>
                </label>
              </li>
            )
          })}
        </ul>
      )}
    </section>
      <section className="worker-section" aria-labelledby="worker-amounts-heading">
        <div className="section-heading">
          <p className="eyebrow">PAYMENT TRACKING</p>
          <h2 id="worker-amounts-heading">Record Store Amounts</h2>
        </div>
        {assignedStores.length === 0 ? (
          <p className="empty-message">Store amounts are available for stores assigned to your deliveries.</p>
        ) : (
          <form
            className="worker-store-amount-form"
            onSubmit={handleRecordStoreAmounts}
            onChange={() => {
              setPaymentSubmitted(false)
              setPaymentMessage('')
              setPaymentError('')
            }}
          >
            <label className="worker-field">
              Assigned store
              <select
                value={paymentForm.storeId}
                onChange={(event) =>
                  setPaymentForm({ ...paymentForm, storeId: event.target.value })
                }
                required
              >
                <option value="">Select an assigned store</option>
                <optgroup label="Currently Assigned Stores">
                  {currentlyAssignedStores.length === 0 ? (
                    <option disabled>No currently assigned stores</option>
                  ) : (
                    currentlyAssignedStores.map((store) => (
                      <option key={store.id} value={store.id}>{store.name}</option>
                    ))
                  )}
                </optgroup>
                <optgroup label="Previously Delivered Stores">
                  {previouslyDeliveredStores.length === 0 ? (
                    <option disabled>No previously delivered stores</option>
                  ) : (
                    previouslyDeliveredStores.map((store) => (
                      <option key={store.id} value={store.id}>{store.name}</option>
                    ))
                  )}
                </optgroup>
              </select>
            </label>
            <p className="worker-current-balance">
              Current outstanding balance:{' '}
              <strong>{formatCurrency(selectedStoreBalance)}</strong>
            </p>
            <label className="worker-field">
              New amount owed (USD)
              <input
                type="number"
                min="0"
                step="0.01"
                value={paymentForm.amountOwed}
                onChange={(event) =>
                  setPaymentForm({ ...paymentForm, amountOwed: event.target.value })
                }
              />
            </label>
            <label className="worker-field">
              Payment collected (USD)
              <input
                type="number"
                min="0"
                step="0.01"
                value={paymentForm.amountCollected}
                disabled={paymentForm.settleBalance}
                onChange={(event) =>
                  setPaymentForm({ ...paymentForm, amountCollected: event.target.value })
                }
              />
            </label>
            <label className="worker-full-payment-control">
              <input
                type="checkbox"
                checked={paymentForm.settleBalance}
                onChange={(event) =>
                  setPaymentForm({
                    ...paymentForm,
                    settleBalance: event.target.checked,
                    amountCollected: '',
                  })
                }
              />
              <span>Settle current outstanding balance</span>
            </label>
            <label className="worker-field">
              Payment method
              <select
                value={paymentForm.paymentMethod}
                onChange={(event) =>
                  setPaymentForm({ ...paymentForm, paymentMethod: event.target.value })
                }
              >
                <option>Cash</option>
                <option>Check</option>
                <option>Bank Transfer</option>
                <option>Other</option>
              </select>
            </label>
            <label className="worker-field worker-notes-field">
              Payment notes
              <textarea
                rows="3"
                value={paymentForm.notes}
                onChange={(event) =>
                  setPaymentForm({ ...paymentForm, notes: event.target.value })
                }
              />
            </label>
            {paymentError && <p className="form-error" role="alert">{paymentError}</p>}
            {paymentMessage && <p className="employee-feedback" role="status">{paymentMessage}</p>}
            <button type="submit" disabled={paymentSubmitted}>Record store amounts</button>
          </form>
        )}
      </section>
    </>
  )
}

export default DeliveryWorkerDashboard
