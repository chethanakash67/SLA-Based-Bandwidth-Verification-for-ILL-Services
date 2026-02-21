# SLA-Based Bandwidth Verification System
## Internet Leased Line (ILL) Services

A real-time web dashboard that monitors Internet Leased Line bandwidth, verifies SLA compliance, and displays results with intuitive visualizations. Built with a **separate Express.js backend** and **PostgreSQL database** for production-grade architecture.

![Next.js](https://img.shields.io/badge/Next.js-15-black)
![Express.js](https://img.shields.io/badge/Express.js-4.x-green)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8)
![Recharts](https://img.shields.io/badge/Recharts-2.x-8884d8)

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 15+ (running locally)

### Setup

```bash
# 1. Install frontend dependencies
npm install

# 2. Install backend dependencies
cd server && npm install && cd ..

# 3. Initialize the PostgreSQL database
cd server && npm run init-db && cd ..

# 4. Start the backend (Express + PostgreSQL)
cd server && npm start &

# 5. Start the frontend (Next.js)
npm run dev

# 6. Open in your browser
open http://localhost:3000
```

The dashboard will automatically start generating simulated bandwidth readings and updating every 3 seconds. Data is persisted in PostgreSQL!

---

## 🏗️ Architecture

```
┌─────────────────────┐     ┌────────────────────────┐     ┌──────────────┐
│   Next.js Frontend  │────▶│   Express.js Backend   │────▶│  PostgreSQL  │
│   (Port 3000)       │     │   (Port 5001)          │     │  (Port 5432) │
│                     │     │                        │     │              │
│   • Dashboard UI    │     │   • API Routes         │     │  bandwidth_  │
│   • Recharts        │     │   • SLA Logic          │     │  readings    │
│   • Auto-refresh    │     │   • Bandwidth Sim      │     │  table       │
└─────────────────────┘     └────────────────────────┘     └──────────────┘
```

---

## 📋 How It Works

### SLA Parameters

| Parameter | Value | Description |
|---|---|---|
| Promised Bandwidth | 100 Mbps | Contractual guaranteed bandwidth |
| Allowed Drop | 5% | Maximum acceptable reduction |
| Min Threshold | 95 Mbps | Computed: 100 × (1 - 0.05) |
| Required Compliance | 95% | Minimum % of compliant readings |

### Verification Process

1. **Simulation**: Bandwidth readings are generated with realistic network patterns
2. **Storage**: Each reading is inserted into PostgreSQL via Express API
3. **Comparison**: Each reading is compared against the minimum SLA threshold (95 Mbps)
4. **Classification**: Marked as "Compliant" (≥ 95 Mbps) or "Violation" (< 95 Mbps)
5. **Calculation**: Compliance % = (Compliant Readings / Total Readings) × 100
6. **Determination**: If compliance % ≥ 95% → SLA "Met", otherwise → SLA "Breached"

---

## 📁 Folder Structure

```
hackthon/
├── server/                          # ── Express.js Backend ──
│   ├── package.json
│   ├── .env                         # DB connection, port config
│   ├── scripts/
│   │   └── init-db.js               # Database initialization
│   └── src/
│       ├── index.js                 # Express entry point
│       ├── db.js                    # PostgreSQL connection pool
│       ├── lib/
│       │   ├── sla-config.js        # SLA parameters
│       │   ├── bandwidth-simulator.js   # Data generation
│       │   └── sla-verifier.js      # SLA verification logic
│       └── routes/
│           ├── bandwidth.js         # POST /simulate, GET /readings
│           └── sla.js               # GET /verify, GET /config
│
├── src/                             # ── Next.js Frontend ──
│   ├── app/
│   │   ├── globals.css              # Premium dark theme
│   │   ├── layout.tsx               # Root layout
│   │   └── page.tsx                 # Dashboard page
│   ├── components/
│   │   ├── DashboardHeader.tsx      # Header with live indicator
│   │   ├── StatsCards.tsx           # KPI summary cards
│   │   ├── BandwidthChart.tsx       # Bandwidth trend chart
│   │   ├── ReadingsTable.tsx        # Color-coded table
│   │   └── SlaGauge.tsx             # Radial compliance gauge
│   └── lib/
│       ├── sla-config.ts            # TypeScript types
│       ├── bandwidth-simulator.ts   # TypeScript types
│       └── sla-verifier.ts          # TypeScript types
└── README.md
```

---

## 📡 API Endpoints (Express — Port 5001)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `POST` | `/api/bandwidth/simulate?count=N` | Generate N readings → PostgreSQL |
| `GET` | `/api/bandwidth/readings` | Get all readings from PostgreSQL |
| `GET` | `/api/sla/verify` | Run SLA verification on DB data |
| `GET` | `/api/sla/config` | Get SLA configuration |

---

## 🗄️ Database Schema

```sql
CREATE TABLE bandwidth_readings (
  id          SERIAL PRIMARY KEY,
  timestamp   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  bandwidth   DECIMAL(8,2) NOT NULL,
  threshold   DECIMAL(8,2) NOT NULL,
  status      VARCHAR(20) NOT NULL CHECK (status IN ('Compliant', 'Violation'))
);
```

**Indexes**: `timestamp DESC`, `status` — for fast time-series queries and violation filtering.

---

## 🎨 Dashboard Features

- **Real-time monitoring** — Auto-refreshes every 3 seconds
- **5 KPI cards** — Total readings, compliance %, violations, SLA status, avg bandwidth
- **Bandwidth trend chart** — Interactive line chart with SLA threshold reference line
- **Color-coded table** — Green rows for compliant, red for violations
- **SLA compliance gauge** — Animated radial indicator
- **Live status indicator** — Pulsing green dot when system is active
- **Dark premium theme** — Glassmorphism, gradients, smooth animations

---

## 🔮 Future Enhancements

- **Email/SMS alerts** when SLA violations are detected
- **Multi-customer support** with separate SLA contracts per client
- **PDF report generation** for monthly SLA compliance reports
- **Configurable SLA parameters** via admin UI
- **Real probe integration** with SNMP or network monitoring APIs
- **Bandwidth prediction** using ML trend analysis

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, TypeScript, Tailwind CSS, Recharts |
| Backend | Node.js, Express.js |
| Database | PostgreSQL 15 |
| Data | Simulated (no hardware needed) |

---

*Built for Telecom Project Expo Demonstration*
