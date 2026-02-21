/**
 * Express Server Entry Point
 * 
 * This is the main file for the SLA Bandwidth Verification backend.
 * It sets up Express with CORS, JSON parsing, and mounts the API routes.
 * 
 * ARCHITECTURE:
 *   Client (Next.js :3000) → Express API (:5000) → PostgreSQL (:5432)
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import route handlers
const bandwidthRoutes = require('./routes/bandwidth');
const slaRoutes = require('./routes/sla');

// ─── Create Express App ─────────────────────────────────────────────────
const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ──────────────────────────────────────────────────────────

// Enable CORS so the Next.js frontend can call this API
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
}));

// Parse JSON request bodies
app.use(express.json());

// ─── API Routes ─────────────────────────────────────────────────────────

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'SLA Bandwidth Server is running' });
});

// Mount bandwidth routes: POST /api/bandwidth/simulate, GET /api/bandwidth/readings
app.use('/api/bandwidth', bandwidthRoutes);

// Mount SLA routes: GET /api/sla/verify, GET /api/sla/config
app.use('/api/sla', slaRoutes);

// ─── Start Server ───────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`
  ╔═══════════════════════════════════════════════════╗
  ║   SLA Bandwidth Verification Server              ║
  ║   Running on http://localhost:${PORT}               ║
  ║   PostgreSQL: ${process.env.DATABASE_URL ? 'Connected' : 'Not configured'}            ║
  ╚═══════════════════════════════════════════════════╝
  `);
});
