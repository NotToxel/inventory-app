# InventoryApp

A modern full-stack application for managing products and creating orders, built with Node.js, React, and PostgreSQL.

## Quick Start (Docker)

1.  **Prerequisites**: Ensure Docker Desktop is running.
2.  **Run**:
    ```bash
    docker-compose up --build
    ```
3.  **Access**:
    *   **Frontend**: [http://localhost:5173](http://localhost:5173) (or 5174 if busy)
    *   **Backend API**: [http://localhost:3000](http://localhost:3000)

## Manual Setup (No Docker)

If you prefer to run services individually:

### 1. Database
Ensure you have a PostgreSQL instance running. Update `.env` in `api/` if needed.
```bash
# Connection string
DATABASE_URL="postgresql://postgres:password@localhost:5432/inventory_app_db?schema=public"
```

### 2. Backend (API)
```bash
cd api
npm install
npx prisma migrate dev --name init  # Run migrations
npx prisma db seed                # Seed database
npm run dev                       # Start server on port 3000
```

### 3. Frontend (Web)
```bash
cd web
npm install
npm run dev                       # Start Vite server
```

## Project Structure

### `/api` (Backend)
Built with **Node.js, Express, TypeScript, and Prisma**.

*   `src/index.ts`: Entry point. Configures Express app and middleware.
*   `src/routes/index.ts`: API route definitions.
*   `src/controllers/`: Business logic.
    *   `products.ts`: Handles product creation, updates, and searching.
    *   `orders.ts`: Handles **transactional** order creation.
*   `src/prisma.ts`: Singleton Prisma client instance.
*   `prisma/schema.prisma`: Database schema definition.

### `/web` (Frontend)
Built with **React, TypeScript, Vite, Tailwind CSS (v4)**.

*   `src/services/api.ts`: Axios client for communicating with the backend.
*   `src/pages/`:
    *   `ProductsPage.tsx`: Grid view of products with inline editing.
    *   `CreateOrderPage.tsx`: Split-view interface for building orders.
    *   `OrdersPage.tsx`: List of past orders.
*   `src/components/`: Reusable UI components (Layout, ErrorBoundary).
*   `src/index.css`: Global styles using Tailwind v4.

## Key Design Decisions

1.  **Tailwind CSS v4**: Utilized the latest version for modern styling.
2.  **Transactional Integrity**: Order creation uses `prisma.$transaction`.
3.  **React Query**: Handles data fetching and caching.
4.  **Modern UI**: Glassmorphic design with Slate & Indigo palette.
