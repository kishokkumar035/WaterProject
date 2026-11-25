# CanMate — Water Delivery Platform

A full-stack water delivery management system with a customer-facing landing page, customer portal, and admin dashboard.

## Project Structure

```
WaterProject/
├── src/                   # Backend (Node.js + Express + Prisma)
│   ├── controllers/
│   ├── routes/
│   ├── services/
│   ├── middleware/
│   └── app.js / server.js
├── frontend/              # Customer landing page + portal (React + Vite + Tailwind)
├── admin/                 # Admin dashboard (React + Vite + Tailwind)
└── prisma/                # Database schema (PostgreSQL)
```

## Tech Stack

- **Backend** — Node.js, Express, Prisma ORM, PostgreSQL
- **Frontend** — React 19, Vite, Tailwind CSS v4, Framer Motion, GSAP
- **Admin** — React 19, Vite, Tailwind CSS v4, Framer Motion
- **Auth** — JWT (HttpOnly cookies), OTP via email (Nodemailer)

## Setup

### 1. Install dependencies

```bash
# Backend
npm install

# Customer frontend
cd frontend && npm install

# Admin portal
cd ../admin && npm install
```

### 2. Configure environment

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DB_NAME?schema=public"
JWT_SECRET="your-secret-key"

# Optional — for real OTP emails
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=CanMate <noreply@canmate.com>
```

### 3. Set up the database

```bash
npx prisma db push
npx prisma generate
```

### 4. Run the project

```bash
# Terminal 1 — Backend (port 3000)
node src/server.js

# Terminal 2 — Customer frontend (port 5173)
cd frontend && npm run dev

# Terminal 3 — Admin portal (port 5174)
cd admin && npm run dev
```

## Features

- Customer registration with email OTP verification
- Customer login / forgot password via OTP
- Product catalogue with live stock
- Cart + checkout with structured address form
- Payment methods: Cash on Delivery, UPI (with transaction ID), Card, Bank Transfer
- Real-time order tracking with status steps
- Admin dashboard with live SSE notifications for new orders
- Admin controls: orders, products, customers, payments, reports
- Website content management (site name, hero text, contact info, UPI ID)
- Admin profile editing
- WhatsApp floating order button
