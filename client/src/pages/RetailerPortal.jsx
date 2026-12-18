import { useState } from 'react'
import SiteNav from '../components/SiteNav.jsx'
import { useOrders } from '../context/useOrders.js'

const products = [
  { id: 'sourdough', name: 'Rustic sourdough loaf', category: 'Bakery', unit: 'loaf', description: 'Naturally leavened, baked fresh each morning.' },
  { id: 'whole-milk', name: 'Whole milk', category: 'Dairy', unit: '2 L bottle', description: 'Locally sourced, pasteurized whole milk.' },
  { id: 'golden-bites-chocolate', name: 'Golden Bites chocolate', category: 'Confectionery', unit: 'box', description: 'Packaged Golden Bites chocolate for retail shelves.' },
  { id: 'roll-cake', name: 'Roll Cake', category: 'Bakery', unit: 'cake', description: 'Soft sponge roll cake, ready to stock.' },
  { id: 'chips', name: 'Chips', category: 'Snacks', unit: 'bag', description: 'Crispy packaged chips for retail shelves.' },
  { id: 'olive-oil', name: 'Extra virgin olive oil', category: 'Pantry', unit: '750 ml bottle', description: 'Cold-pressed olive oil for everyday shelves.' },
]

function RetailerPortal() {
  const { submitOrder } = useOrders()
  const [storeDetails, setStoreDetails] = useState({ name: '', address: '', contact: '', notes: '' })
  const [quantities, setQuantities] = useState({})
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState('')

  function handleSubmit(event) {
    event.preventDefault()

    const selectedItems = products
      .filter((product) => Number(quantities[product.id]) > 0)
      .map((product) => ({
        productName: product.name,
        quantity: Number(quantities[product.id]),
        unit: product.unit,
      }))

    if (!storeDetails.name.trim() || !storeDetails.address.trim() || !storeDetails.contact.trim()) {
      setError('Enter your store name, address, and contact information.')
      setConfirmation('')
      return
    }

    if (selectedItems.length === 0 || selectedItems.some((item) => !Number.isInteger(item.quantity))) {
      setError('Choose at least one product and enter whole-number quantities.')
      setConfirmation('')
      return
    }

    submitOrder({
      storeName: storeDetails.name.trim(),
      storeAddress: storeDetails.address.trim(),
      contact: storeDetails.contact.trim(),
      notes: storeDetails.notes.trim(),
      items: selectedItems,
    })
    setStoreDetails({ name: '', address: '', contact: '', notes: '' })
    setQuantities({})
    setError('')
    setConfirmation('Your order request has been sent to the delivery team.')
  }

  return (
    <>
      <SiteNav />
      <main className="app-shell retailer-page">
        <header className="page-header">
          <p className="eyebrow">RETAILER PORTAL</p>
          <h1>Order for your store</h1>
          <p className="page-description">
            Select the products and quantities your deli, grocery, or local market needs.
          </p>
        </header>

        <form className="retailer-order-form" onSubmit={handleSubmit}>
          <section className="retailer-section" aria-labelledby="retailer-details-heading">
            <div className="section-heading">
              <p className="eyebrow">YOUR BUSINESS</p>
              <h2 id="retailer-details-heading">Store information</h2>
            </div>
            <div className="retailer-details-grid">
              <label className="retailer-field">
                Store name
                <input
                  name="storeName"
                  value={storeDetails.name}
                  onChange={(event) => setStoreDetails({ ...storeDetails, name: event.target.value })}
                  autoComplete="organization"
                  required
                />
              </label>
              <label className="retailer-field">
                Store address
                <input
                  name="storeAddress"
                  value={storeDetails.address}
                  onChange={(event) => setStoreDetails({ ...storeDetails, address: event.target.value })}
                  autoComplete="street-address"
                  required
                />
              </label>
              <label className="retailer-field">
                Contact information
                <input
                  name="contact"
                  value={storeDetails.contact}
                  onChange={(event) => setStoreDetails({ ...storeDetails, contact: event.target.value })}
                  placeholder="Phone or email"
                  autoComplete="tel"
                  required
                />
              </label>
              <label className="retailer-field retailer-notes-field">
                Additional notes
                <textarea
                  name="notes"
                  rows="3"
                  value={storeDetails.notes}
                  onChange={(event) => setStoreDetails({ ...storeDetails, notes: event.target.value })}
                  placeholder="Delivery preferences or order details"
                />
              </label>
            </div>
          </section>

          <section className="retailer-section" aria-labelledby="catalog-heading">
            <div className="list-heading">
              <div className="section-heading">
                <p className="eyebrow">CURRENT SELECTION</p>
                <h2 id="catalog-heading">Browse products</h2>
              </div>
              <span className="catalog-count">{products.length} items</span>
            </div>
            <div className="product-grid">
              {products.map((product) => (
                <article className="product-item" key={product.id}>
                  <div className="product-item-heading">
                    <span className="product-category">{product.category}</span>
                    <h3>{product.name}</h3>
                    <p>{product.description}</p>
                  </div>
                  <label className="product-quantity">
                    <span>Quantity <span className="product-unit">({product.unit})</span></span>
                    <input
                      aria-label={`Quantity of ${product.name}`}
                      type="number"
                      min="0"
                      step="1"
                      value={quantities[product.id] ?? '0'}
                      onChange={(event) => setQuantities({ ...quantities, [product.id]: event.target.value })}
                    />
                  </label>
                </article>
              ))}
            </div>
          </section>

          {error && <p className="form-error" role="alert">{error}</p>}
          {confirmation && <p className="order-confirmation" role="status">{confirmation}</p>}
          <button className="retailer-submit" type="submit">Submit order request</button>
        </form>
      </main>
    </>
  )
}

export default RetailerPortal
