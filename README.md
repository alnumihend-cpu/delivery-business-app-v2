
# Delivery Business App — Product 2

A web-based delivery and order management system designed to help small delivery businesses organize store visits, manage customer orders, track deliveries, and record payments.

Product 2 builds upon my original Delivery Business App. The proposed improvements focus on allowing store owners to submit order requests directly, reducing manual work, improving communication, and keeping business information organized in one place.

**Partner:** Ali  
**Partner's role:** Owner & Manager  
**Team:** Hend  
**Course:** CMP 464/343 — Product 2  
**Live demo:** Coming soon

---

## 1. About the Partner

My partner is the owner and manager of their own delivery and distribution business. The business distributes snacks, cakes, and chocolates under its own brand, along with products from other brands.

Its customers include delis, grocery stores, and local markets. Currently, customers place orders through phone calls or text messages. Delivery workers also visit stores regularly, sometimes without receiving an order beforehand.

The goal is to improve order organization, communication between customers and delivery workers, and the efficiency of daily business operations.

---

## 2. Discovery Log

**Conversation #1 · 11/14 · In Person and Phone · With the Owner and Manager**

### Their goals

- Improve the organization of orders, deliveries, and payments.
- Reduce unnecessary store visits and transportation expenses.
- Improve communication with customers and delivery workers.
- Maintain regular contact with stores.
- Help consumers locate nearby stores carrying the business's products.

### How the work happens today

Customers place orders through phone calls or text messages. Delivery workers also visit stores without receiving requests beforehand. The business visits approximately 5–8 stores over a period of one to two days. Orders, payments, and deliveries are tracked manually using notebooks, messages, Excel, and memory.

### Pain points

- Forgotten orders and outstanding payments.
- Miscommunication between customers and delivery workers.
- Unnecessary store visits that waste time and gas.
- Difficulty remembering when each store last received a delivery.
- Business information scattered across multiple sources.

### Tools they use now

- Notebooks
- Phone calls and text messages
- Microsoft Excel
- Memory

### What they wish existed

- A centralized system for managing orders, deliveries, and payments.
- An online ordering option for store owners.
- A way to view each store's delivery history.
- Automatic follow-up reminders for stores that have not received a delivery in 30 days.
- A way for consumers to find nearby stores carrying the business's products.

### Best quote

> "We want to make things easier for both our business and our customers, while also helping consumers find and purchase our products at stores near them."

---

## 3. Workflow Map (Today)

```mermaid
flowchart TD
    A[Store needs products] --> B[Phone call or text message]
    B --> C[Record order manually]
    C --> D[Plan store visits]
    H[Regular visits without orders] --> D
    D --> E[Deliver products]
    E --> F[Collect or record payment]
    F --> G[Track delivery history manually]
    G --> I[Follow up with stores]

    C --> P1[⚠️ Forgotten orders]
    D --> P2[⚠️ Wasted time and gas]
    F --> P3[⚠️ Missed payments]
    I --> P4[⚠️ Forgotten follow-ups]
```

### Main pain points

- ⚠️ Orders can be forgotten or misplaced.
- ⚠️ Workers make unnecessary store visits.
- ⚠️ Payments can be missed or forgotten.
- ⚠️ Store follow-ups depend on memory.

---

## 4. Problem Statement

The company owner finds it difficult to track the customers' requests in a day-to-day manner, payments outstanding, or delivery history when dealing with orders, payments, and store visits. The business visits about 5–8 stores over one to two days, sometimes without knowing if the stores require products. This leads to excessive travel, lost time, gas costs, and lost sales.

This is due to the fact that the information in the business is spread around notebooks, text messages, Excel, and memory. The current process is cumbersome to maintain organization, communicate, and regularly check in with stores. Consumers also want a simple method to identify stores that have the products in the area around them.

### They'll know this is solved when:

- Store owners can easily place orders.
- The business can keep track of orders, deliveries, and outstanding payments.
- The owner can identify stores that have not received a delivery in 30 days.
- Workers make fewer unnecessary store visits.
- Consumers can easily find nearby stores carrying the business's products (future improvement).

---

## 5. Existing vs. Desired Solutions

| Area | Today (Existing) | Desired | Gap |
|---|---|---|---|
| Customer orders | Phone calls and text messages | Online product ordering | No centralized ordering system |
| Delivery management | Notebooks, Excel, and memory | Organized delivery records | Information is scattered |
| Payment tracking | Manual records | Organized payment and balance tracking | Forgotten or missed payments |
| Store visits | Regular visits, sometimes without requests | Visits based on customer needs | Unnecessary trips and gas expenses |
| Store follow-ups | Relying on memory | Reminders after 30 days without a delivery | No automatic reminders |
| Product accessibility | Consumers search for products themselves | Find nearby stores carrying the products | No centralized store locator |

**Solution type:** A combination of a custom web application and automation.

### Why does this fit your partner?

This eliminates the need for numerous tools and manual records, simplifying daily operations within the business. This will enhance the existing Product 1 application, allowing the business to accept customer orders, manage delivery and payment history, and automatically identify stores that need follow-ups.

The application could also be used to help consumers locate nearby stores that sell the business's products in the future.

---

## 6. Features & Benefits

| Feature | Benefit for the Partner | MVP or Later? |
|---|---|---|
| Online product ordering | Allows store owners to submit orders directly and reduces miscommunication. | MVP |
| Automatic store follow-up reminders | Identifies stores that have not received a delivery in 30 days. | MVP |
| Permanent data storage | Keeps orders, deliveries, payments, and store information saved and organized. | MVP |
| Nearby store locator | Helps consumers find nearby stores carrying the business's products. | Later |
| Email and text notifications | Improves communication with customers and workers. | Later |

### MVP (Minimum Viable Product)

- Online product ordering connected to the existing business dashboard.
- Automatic 30-day store follow-up reminders.
- Permanent storage of business records.

### Later

- Nearby store locator for consumers.
- Automatic email and text notifications.

### Not Doing

- Online payment processing.
- Live GPS delivery tracking.
- Automatic delivery route optimization.

---

## 7. Tech Stack & Architecture

### Surface

**Surface:** Web application

**Why:** A web application allows the business owner, delivery workers, and store owners to access the system from their phones, tablets, or computers without installing an application.

### Planned Tech Stack

| Piece | Choice | Why |
|---|---|---|
| Front end | React, JavaScript, HTML, CSS | Reuse the existing interface and build new features. |
| Back end / automation logic | JavaScript and Supabase | Process customer orders and identify stores requiring follow-ups. |
| Data | Supabase (PostgreSQL) | Permanently store orders, payments, store information, and delivery history. |
| Outside services / APIs | Supabase API | Connect the application to the database. |
| Hosting | Vercel | Make the application accessible online. |
| Development tools | VS Code, GitHub, GitHub Copilot | Develop, manage, and improve the existing project. |

### Planned Architecture

An order is placed via the web application. The order is saved in the database and displayed on the business owner's dashboard. The owner will be able to handle orders, delivery statuses, and payment tracking.

It also provides a review of the last delivery date for each store and identifies stores that haven't received a delivery in 30 days.

### Architecture Diagram

```mermaid
flowchart TD
    A[Store Owner] --> B[Online Order Form]
    B --> C[Supabase Database]
    C --> D[Business Dashboard]
    D --> E[Manage Orders and Deliveries]
    D --> F[Track Payments]
    C --> G[30-Day Follow-up Check]
    G --> D
```

### Data Privacy

Business records, customer information, and payment balances should only be accessible to authorized users. Database access controls will be required before using real business data.

---

## 8. Solution Brief (For Your Partner)

### The problem we heard

Coordinating orders, deliveries, payments, and store visits with notebooks, messages, Excel, and memory makes it challenging to stay organized. This can cause lost orders, missed payments, unnecessary trips, and lost chances of follow-up calls to stores.

### What we're building

We are improving the existing Delivery Business App to make it easier for the business to manage its daily operations.

Store owners will be able to place orders online, while the business owner can manage orders, track payments, view delivery history, and identify stores that have not received a delivery in 30 days.

### How it will help

- Save time and reduce unnecessary trips and gas expenses.
- Reduce forgotten orders and payments.
- Improve communication between the business and its customers.
- Keep business records organized in one place.
- Maintain stronger relationships with stores through regular follow-ups.

### What you'll need to do

Owners of stores will be placing their orders online. Orders will be checked, delivery statuses will be updated, and payments will be recorded by the business owner and delivery workers.

The system will automatically identify stores that have not received a delivery in 30 days.

### What it won't do yet

The first version will not include online payments, live GPS tracking, or automatic delivery route planning.

A future improvement would be to find nearby stores carrying the business's products and thus make the products more accessible and reach more customers.

---

## 9. Demo

**Demo video:** [To be added after development]

**Live application:** [To be added after deployment]

---

## 10. Partner Feedback

**Date:** [To be added]

**Format:** [In person / Phone / Video call]

**Partner:** Business owner and manager

### Partner Quotes

> [To be added after the demonstration.]

> [To be added after the demonstration.]

### What worked

[Features the partner found useful.]

### What didn't work or was confusing

[Issues or difficulties identified by the partner.]

### What they'd want next

[Additional features or improvements requested by the partner.]

---

## 12. What We Learned

In Product 2, I found out how important it is to know what a business owner needs before creating a solution for them. I learned that creating a product isn't simply a matter of coding, it's a matter of fixing actual issues and making life easier for people.

I learned about the difficulties of ordering, payment, deliveries, and customer handling through the discovery conversations.

Rather than create a new application from scratch, I chose to augment my existing application with additional features requested by the business owner.

I also got to know the significance of having a priority list of features, user feedback, and a simple and useful product.

### Development Experience

[To be completed after development and testing.]

---

## Previous Project

Product 1 documentation is available in [PRODUCT1.md](./PRODUCT1.md).
