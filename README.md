# Smart Cart Expiry & Reservation System

A full-stack e-commerce simulation where items are temporarily reserved in a cart and automatically released if the transaction isn't completed within a fixed time limit.

## Tech Stack

- **Frontend**: React (TS), Tailwind CSS v4, Axios, Socket.io Client, Framer Motion
- **Backend**: Node.js (TS), Express, MongoDB, Redis, BullMQ, Socket.io
- **Key Features**: Atomic Redis operations, BullMQ workers for TTL handling, Real-time stock sync.

## Prerequisites

- Node.js (v18+)
- MongoDB (Running locally or via Docker)
- Redis (Running locally or via Docker)

## Setup Instructions

### 1. Infrastructure (Optional: Docker)

If you have Docker, you can run MongoDB and Redis easily:

```bash
docker run -d -p 27017:27017 --name smart-mongo mongo
docker run -d -p 6379:6379 --name smart-redis redis
```

### 2. Backend Setup

```bash
cd backend
npm install
# Ensure .env is configured correctly
npm run seed  # This will seed products into MongoDB
npm run dev   # Start the Express server and BullMQ worker
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev   # Start the Vite development server
```

## How to Test

1. Open the frontend in your browser.
2. Add a product to the cart. You will see a "Reservation started" alert.
3. Go to the **Cart** page. You will see a live countdown timer (5:00 minutes).
4. **Case A (Expiry)**: Wait for 5 minutes. The item will expire, and the stock will be automatically restored in the database.
5. **Case B (Checkout)**: Click "Proceed to Checkout" and confirm. The stock will be permanently deducted.
6. **Case C (Real-time)**: Open the **Admin Dashboard** in another tab. Update the stock and watch it change in real-time on the product page.

## Project Structure

### Backend
- `src/services/reservation.service.ts`: Core logic for atomic Redis reservations using Lua scripts.
- `src/workers/expiry.worker.ts`: BullMQ processor for handling delayed stock restoration.
- `src/routes/api.ts`: API endpoints for Cart, Products, and Checkout.

### Frontend
- `src/context/SocketContext.tsx`: Global socket listener for real-time updates.
- `src/pages/CartPage.tsx`: Live cart with countdown timers per item.
- `src/pages/AdminDashboard.tsx`: Real-time inventory control panel.

## Environment Variables (.env)

### Backend
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/smartcart
REDIS_HOST=localhost
REDIS_PORT=6379
```

### Frontend
```
VITE_API_URL=http://localhost:5000
```
