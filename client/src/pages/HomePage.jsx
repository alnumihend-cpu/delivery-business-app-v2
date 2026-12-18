import { Link } from 'react-router-dom'
import SiteNav from '../components/SiteNav.jsx'

function HomePage() {
  return (
    <>
      <SiteNav />
      <main className="app-shell home-page">
        <header className="page-header home-intro">
          <p className="eyebrow">LOCAL SUPPLY, SIMPLIFIED</p>
          <h1>Good business starts with a reliable delivery.</h1>
          <p className="page-description">
            A shared place for local retailers to order and delivery teams to keep daily operations moving.
          </p>
        </header>

        <section className="portal-choices" aria-label="Choose a portal">
          <Link className="portal-choice business-choice" to="/business">
            <span className="portal-choice-label">FOR DELIVERY TEAMS</span>
            <h2>Business Portal</h2>
            <p>Manage stores, deliveries, payments, and incoming retailer orders.</p>
            <span className="portal-choice-action">Open Business Portal <span aria-hidden="true">→</span></span>
          </Link>
          <Link className="portal-choice retailer-choice" to="/retailer">
            <span className="portal-choice-label">FOR LOCAL RETAILERS</span>
            <h2>Retailer Portal</h2>
            <p>Browse the current product list and send an order request to your delivery partner.</p>
            <span className="portal-choice-action">Browse products <span aria-hidden="true">→</span></span>
          </Link>
        </section>
      </main>
    </>
  )
}

export default HomePage
