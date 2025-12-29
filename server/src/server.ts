import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import connectDB from './config/db';
import { authHandler } from './config/auth';


dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ⬇️ WAJIB, karena pakai nginx reverse proxy
app.set("trust proxy", 1);

// Connect Database then initialize scheduler
connectDB();

// Security Middleware
app.use(helmet());
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
});
app.use(limiter);

// Performance Middleware
app.use(compression());

// Middleware
app.use((req, res, next) => {
    console.log(`[Request] ${req.method} ${req.url}`);
    next();
});

app.use(cors({
    origin: `${process.env.CLIENT_URL}`, // Frontend
    credentials: true
}));
app.use(express.json());

// Health Check
app.get('/', (req, res) => {
    res.json({
        status: 'ok',
        service: 'Boilerplate API',
        version: '1.0.0',
        timestamp: new Date().toISOString()
    });
});


// Routes
// Note: app.all preserves full path. Better Auth likely expects /api/auth prefix since it's in baseURL.
console.log("Mounting auth handler at /api/auth/*path");
app.all("/api/auth/*path", authHandler);

app.listen(PORT, () => {
    console.log(`Server running on Port ${PORT}`);
    console.log(`Auth Base URL: ${process.env.BASE_URL || "/api/auth"}`);
});
