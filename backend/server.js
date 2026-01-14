const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Import Route Files
const authRoutes = require('./routes/authRoutes');
const examRoutes = require('./routes/examRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

app.get('/', (req, res) => {
    res.send("If you see this, the server is definitely working!");
});

// --- Middleware ---
app.use(cors({
    origin: [
        "http://localhost:3000",
        "http://10.180.115.17:3000"
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
}));

app.use(express.json()); // Parses JSON bodies (Required for Postman)

// --- API Routes ---
// These prefixes define your URLs (e.g., http://localhost:5000/api/auth/login)
app.use('/api/auth', authRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/admin', adminRoutes);

// --- System Routes ---
// Sync Route: Students call this to get the exact server time for the timer
app.get('/api/server-time', (req, res) => {
    res.json({ serverTime: new Date().getTime() });
});

// Health Check Route: Use this to test if server is alive in Browser/Postman
app.get('/api/test', (req, res) => {
    res.status(200).send("Backend Server is Connected and Live!");
});

// --- Database Connection ---
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("✅ Successfully connected to MongoDB Atlas"))
    .catch(err => {
        console.error("❌ MongoDB Connection Error:");
        console.error(err.message);
    });

// --- Server Activation ---
const PORT = process.env.PORT || 5000;

// '0.0.0.0' allows the server to be accessed by other devices on your local network
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📍 Test it at: http://localhost:${PORT}/api/test`);
});