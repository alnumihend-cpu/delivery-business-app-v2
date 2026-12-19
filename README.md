
# Delivery Business App — Product 2

A web-based delivery and order management system designed to help small delivery businesses organize store visits, manage customer orders, track deliveries, and record payments.

Product 2 builds upon my original Delivery Business App. The proposed improvements focus on allowing store owners to submit order requests directly, reducing manual work, improving communication, and keeping business information organized in one place.

**Partner:** Ali  
**Partner's role:** Owner & Manager  
**Team:** Hend  
**Course:** CMP 464/343 — Product 2  
**Demo video:** (https://drive.google.com/file/d/155H7ncdXdoxWUyiaXvxAFtcDlYmIVqzL/view?usp=sharing)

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

### Conversation #2 · 12/18/2026 · Video Call

During the second conversation, I demonstrated the working application to my business partner and received feedback about its functionality, navigation, and retailer order confirmation.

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

| Feature | Benefit for the Partner | Status |
|---|---|---|
| Online retailer ordering | Reduces forgotten orders and miscommunication. | Implemented |
| Manager and worker portals | Organizes employee responsibilities. | Implemented |
| Delivery assignments | Allows managers to assign deliveries and store visits. | Implemented |
| Payment tracking | Tracks outstanding balances, payments, and employees who collect money. | Implemented |
| Automatic 30-day follow-up reminders | Identifies stores requiring follow-up visits. | Implemented |
| Local data storage | Preserves information after refreshing the application. | Implemented |
| Centralized database storage | Allows access across multiple devices. | Future improvement |

### MVP (Minimum Viable Product)

- Online retailer ordering and order management.
- Delivery assignments and automatic 30-day store follow-up reminders.
- Payment tracking and local data storage.

### Future Improvements

- Supabase database integration and secure employee authentication.
- Hamburger navigation menu for the Manager Portal.
- Retailer order acceptance notifications.
- Nearby store locator for consumers.
- Automatic email and text notifications.

### Not Doing in This Version

- Online payment processing.
- Live GPS delivery tracking.
- Automatic delivery route optimization.

---


## 7. Tech Stack & Architecture

### Surface

**Surface:** Web application

**Why:** A web application allows the business owner, delivery workers, and store owners to access the system from their phones, tablets, or computers without installing an application.

### Tech Stack

| Piece | Choice | Why |
|---|---|---|
| Front end | React, JavaScript, HTML, CSS | Build interactive interfaces. |
| Development tool | Vite | Develop and test the application. |
| Application logic | JavaScript | Manage orders, deliveries, payments, and follow-ups. |
| Data storage | localStorage | Save information within the browser. |
| Development tools | VS Code, GitHub, GitHub Copilot | Develop and improve the application. |

### Architecture

The application consists of three portals:

- **Retailer Portal:** Submit wholesale orders.
- **Manager Portal:** Manage orders, employees, stores, deliveries, payments, and follow-ups.
- **Worker Portal:** View assigned deliveries, update delivery statuses, and record payments.

The portals use shared localStorage within the same browser to maintain and update information.

### Architecture Diagram

```mermaid
flowchart TD
    A[Retailer Portal] --> D[Application Logic]
    B[Manager Portal] --> D
    C[Worker Portal] --> D
    D --> E[LocalStorage]
    E --> D
```
### Automatic Store Follow-Up

```mermaid
flowchart LR
    A[Trigger: Follow-up check] --> B[Logic: Check last delivery date]
    B --> C{30 days or more?}
    C -->|Yes| D[Flag store for follow-up]
    C -->|No| E[No follow-up needed]
```


### Data Privacy and Current Limitations

The current version uses localStorage to save information within the browser. It is a functional prototype intended for testing and demonstration using fictional business data.

The application does not currently synchronize data across different devices or provide production-level authentication.

Supabase integration, secure authentication, and centralized database storage are planned future improvements.

---

## 8. Solution Brief (For Your Partner)

### The problem we heard

Managing orders, deliveries, payments, and store visits using notebooks, text messages, Excel, and memory makes it difficult to stay organized. This can lead to forgotten orders, missed payments, unnecessary trips, and missed follow-up opportunities.

### What we built

I improved the existing Delivery Business App by creating three separate portals for managers, delivery workers, and retailers.

- Retailers can submit wholesale orders.
- Managers can manage orders, assign deliveries, organize store visits, and track payments.
- Workers can view assigned deliveries, update delivery statuses, and record payments.
- The system identifies stores that have not received a delivery in 30 days.
- Managers can view payment history, including the names of employees who collected payments.

### How it will help

- Save time and reduce unnecessary trips and gas expenses.
- Reduce forgotten orders and payments.
- Improve communication between managers, workers, and retailers.
- Keep business records organized in one place.
- Improve employee accountability.
- Maintain stronger relationships with stores through regular follow-ups.

### What you'll need to do

- Retailers submit their orders through the Retailer Portal.
- Managers review orders and assign deliveries or store visits.
- Workers complete assigned deliveries and record payments.
- Managers review payment history, store balances, and follow-up reminders.

### What it won't do yet

The current application is a functional prototype that stores information locally in the browser.

Future improvements include:

- Centralized database storage using Supabase.
- Secure employee authentication and cross-device access.
- Hamburger navigation menu for the Manager Portal.
- Retailer order acceptance notifications.
- Nearby store locator for consumers.

This version does not include online payment processing, live GPS tracking, or automatic delivery route planning.

---

## 9. Demo

**Demo video:** https://drive.google.com/file/d/155H7ncdXdoxWUyiaXvxAFtcDlYmIVqzL/view?usp=sharing 

**Live application:** Currently runs locally using Vite.

### How to Run the Application

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173/ after starting the application.

---

## 10. Partner Feedback

**Date:** 12/18/2026

**Format:** Video call

**Partner:** Business owner and manager

### Partner Feedback 

Manager Portal Navigation: I recommended adding a hamburger menu (three horizontal lines) to keep the Manager Portal cleaner and easier to navigate. My business partner agreed that displaying everything on one page looked somewhat cluttered. I made some improvements to the layout by adding arrows and expandable and collapsible sections, but a navigation menu could further improve the user experience.

Order Acceptance Confirmation: My business partner asked how retailers would know whether their submitted orders had been accepted. This highlighted the need for an order confirmation or notification feature that informs retailers when the manager accepts their orders.

---

## 12. What We Learned

In Product 2, I found out how important it is to know what a business owner needs before creating a solution for them. I learned that creating a product isn't simply a matter of coding, it's a matter of fixing actual issues and making life easier for people.

I learned about the difficulties of ordering, payment, deliveries, and customer handling through the discovery conversations.

Rather than create a new application from scratch, I chose to augment my existing application with additional features requested by the business owner.

I also got to know the significance of having a priority list of features, user feedback, and a simple and useful product.

### Development Experience

During the development of Product 2, I improved my existing React application instead of starting from scratch. I used GitHub Copilot to assist with coding, debugging, and implementing new features.

I created separate portals for managers, delivery workers, and retailers. I also added delivery assignments, employee roles, payment tracking, and expandable sections to improve navigation.

One of the main challenges was connecting the different portals and ensuring that information was updated correctly. I tested the application by submitting orders, assigning deliveries, completing deliveries, and recording payments. This experience helped me understand the importance of testing, organizing code, protecting business information, and improving an application based on real user feedback.

---

## Previous Project

Product 1 documentation is available in [PRODUCT1.md](./PRODUCT1.md).
