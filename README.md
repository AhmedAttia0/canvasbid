# CanvasBid — Online Art Auction Marketplace

**CanvasBid** is a full-stack online art auction platform that connects collectors, independent artists, and marketplace moderators in a curated, role-based bidding environment. Built as a clean monorepo with a **React 19 + Tailwind CSS v4** frontend and an **ASP.NET Core 10** backend.

---

## Key Highlights

- **Role-Based Access Control (RBAC):** Distinct workflows and JWT-protected routes for **Buyers**, **Artists**, and **Admins**.
- **Real-Time Bidding & SignalR Hub:** Backend SignalR hub (`/bidHub`) paired with live auction countdowns, minimum-increment bid validation, and full bid history tracking.
- **Automated Auction Lifecycle:** Scheduled auction start/end windows with automatic auction closure and winner notification dispatch.
- **Curatorial Moderation Pipeline:** Artist registrations and newly submitted artworks pass through an Admin approval queue before going live on the marketplace.
- **Deployment-Ready SPA:** Locked Light Theme UI, responsive mobile/tablet layouts, environment-driven API configuration, and Vercel SPA rewrite support.

---

## Core Features by Role

### Buyers (Collectors)
- Browse and filter live auctions by keyword, artwork category (`Painting`, `Pixel Art`, `Digital Art`, `Graffiti`), and curated tags.
- Inspect artwork details, live countdown timers, initial/buy-now pricing, and real-time bid history tables.
- Place validated bids, maintain a personal **Watchlist**, and receive bid/win updates in **Notifications**.

### Artists (Creators)
- Register for an Artist account (subject to Admin verification).
- Access the **Artist Studio** (`/artists`) to list, create, edit, and delete artwork auctions with image uploads, pricing, tags, and auction start/end schedules.

### Admins (Moderators)
- Access the **Admin Dashboard** (`/admin`) to view marketplace overview metrics.
- Review and approve or reject pending **Artist registrations** (`/admin/users`).
- Review and approve or reject pending **Artwork listings** (`/admin/artworks`).

---

## Tech Stack

### Frontend (`frontend/`)
- **Framework:** React 19 (`react`, `react-dom`) + Vite 7
- **Routing:** React Router v7 (`react-router-dom`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) + DaisyUI v5
- **Icons:** `react-icons`
- **Linting:** ESLint 9 (`eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`)

### Backend (`backend/`)
- **Framework:** ASP.NET Core 10 Web API
- **ORM & Database:** Entity Framework Core + SQL Server
- **Real-Time:** SignalR (`/bidHub`)
- **Auth & Identity:** ASP.NET Core Identity + JWT Bearer Authentication

---

## Monorepo Structure

```text
canvasbid/
├── backend/                  # ASP.NET Core 10 Web API
│   ├── Controller/           # Artwork, Auth, Bid, and Notification controllers
│   ├── Data/                 # EF Core DbContext
│   ├── Dtos/                 # Request/response data transfer objects
│   ├── Hubs/                 # SignalR BidHub
│   ├── Migrations/           # EF Core database migrations
│   ├── Models/               # Domain entities (Artworks, Bids, User, Watchlist, etc.)
│   ├── Program.cs            # App startup, Identity, JWT, CORS, and SignalR config
│   ├── canvasBid.csproj      # .NET project file
│   └── canvasBid.slnx        # Solution file
├── frontend/                 # React 19 + Vite SPA
│   ├── public/               # Static assets & CanvasBid SVG logo
│   ├── src/
│   │   ├── admin/            # Admin dashboard, pending artworks & artist approvals
│   │   ├── artists/          # Artist studio, create/update/delete artwork forms
│   │   ├── assets/           # Optimized showcase artwork images
│   │   ├── component/        # Shared UI components (Navbar, Footer, ProductCard, etc.)
│   │   ├── context/          # React contexts (ErrorContext)
│   │   ├── page/             # Route pages (Home, ArtworksHome, Product_page, Watchlist, etc.)
│   │   ├── services/         # API client, Auth, Artwork, Bid, Notification, Token services
│   │   └── utils/            # Image formatting utilities
│   ├── .env.example          # Environment variable template
│   ├── vercel.json           # Vercel SPA fallback rewrite configuration
│   └── vite.config.js        # Vite + Tailwind v4 + React config
└── README.md
```

---

## Local Setup

### 1. Backend (`backend/`)
1. Ensure the **.NET 10 SDK** and **SQL Server** are installed.
2. Update the database connection string and JWT settings in `backend/appsettings.json` (or `appsettings.Development.json`).
3. Apply EF Core migrations and start the API:
   ```bash
   cd backend
   dotnet ef database update
   dotnet run
   ```
   By default, the API listens on `http://localhost:5028` (with Swagger UI enabled).

### 2. Frontend (`frontend/`)
1. Ensure **Node.js 18+** is installed.
2. Install dependencies and configure environment variables:
   ```bash
   cd frontend
   npm install
   cp .env.example .env
   ```
   Edit `frontend/.env` if your backend runs on a different URL:
   ```env
   VITE_API_URL=http://localhost:5028/api
   VITE_DEMO_MODE=true
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Run linting and production build checks:
   ```bash
   npm run lint
   npm run build
   ```
