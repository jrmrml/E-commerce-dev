# ShopMERN - Full Stack E-Commerce Application

A complete e-commerce platform built with the **MERN Stack** (MongoDB, Express, React, Node.js).

---

## Features

### Storefront
- 🛍️ Product listings with search, filtering by category, and pagination
- ⭐ Product detail pages with ratings and customer reviews
- 🛒 Shopping cart with persistent storage
- 📦 Full checkout flow: shipping → payment method → order review → place order
- 💳 Mark orders as paid (demo mode) and track delivery status

### User Accounts
- 🔐 JWT-based authentication (register / login)
- 👤 Profile management with address and password update
- 📋 Order history page

### Admin Panel (`/admin/*`)
- 📊 Dashboard with revenue, orders, users, and product stats
- 📦 Product management: create, edit (with image upload), delete
- 🧾 Order management: view all orders, mark as delivered
- 👥 User management: view, edit, promote/demote admin, delete

---

## Tech Stack

| Layer    | Tech |
|----------|------|
| Frontend | React 18, Vite, Redux Toolkit, React Router v6, Tailwind CSS |
| Backend  | Node.js, Express.js, MongoDB, Mongoose |
| Auth     | JWT + bcryptjs |
| File Upload | Multer |

---

## Project Structure

```
ecommerce/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/authMiddleware.js
│   ├── models/         # User, Product, Order
│   ├── routes/
│   ├── uploads/
│   ├── seeder.js       # Seed sample data
│   ├── server.js
│   └── .env
└── frontend/
    └── src/
        ├── components/ # Navbar, Footer, UI components
        ├── pages/      # All pages including admin/
        └── store/      # Redux slices
```

---

## Setup & Run

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Backend

```bash
cd backend
npm install
# Edit .env with your MongoDB URI and JWT secret
npm run dev
```

### 2. Seed Sample Data

```bash
cd backend
node seeder.js          # Import 8 products + 3 users
node seeder.js -d       # Clear all data
```

**Demo accounts after seeding:**
| Email | Password | Role |
|-------|----------|------|
| admin@example.com | Admin@123 | Admin |
| john@example.com | John@123 | Customer |
| jane@example.com | Jane@123 | Customer |

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies API calls to `http://localhost:5000`.

---

## API Endpoints

| Method | Route | Access |
|--------|-------|--------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/products | Public |
| GET | /api/products/:id | Public |
| POST | /api/products | Admin |
| PUT | /api/products/:id | Admin |
| DELETE | /api/products/:id | Admin |
| POST | /api/products/:id/reviews | Auth |
| GET | /api/orders/myorders | Auth |
| POST | /api/orders | Auth |
| GET | /api/orders/:id | Auth |
| PUT | /api/orders/:id/pay | Auth |
| PUT | /api/orders/:id/deliver | Admin |
| GET | /api/orders | Admin |
| GET | /api/users/profile | Auth |
| PUT | /api/users/profile | Auth |
| GET | /api/users | Admin |
| POST | /api/upload | Admin |
