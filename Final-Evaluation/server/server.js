require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

if (!process.env.JWT_SECRET || !process.env.JWT_SECRET.trim()) {
    console.error("❌ Fatal Error: JWT_SECRET environment variable is missing.");
    process.exit(1);
}

const authRoutes = require("./routes/authRoutes");
const resourceRoutes = require("./routes/resourceRoutes");
const reservationRoutes = require("./routes/reservationRoutes");
const queueRoutes = require("./routes/queueRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

connectDB().catch((err) => {
    console.error("Startup DB connection failed:", err.message);
    process.exit(1);
});

const allowedOrigins = (process.env.CLIENT_URL || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);

if (process.env.NODE_ENV !== "production" && !allowedOrigins.includes("http://localhost:5173")) {
    allowedOrigins.push("http://localhost:5173");
}

app.use(cors({
    origin: (origin, callback) => {
        if (!origin) {
            return callback(null, true);
        }
        const normalizedOrigin = origin.replace(/\/$/, "");
        if (allowedOrigins.includes(normalizedOrigin)) {
            return callback(null, true);
        }
        const corsErr = new Error(`CORS policy blocked origin: ${origin}`);
        corsErr.statusCode = 403;
        return callback(corsErr);
    },
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/queue", queueRoutes);
app.use("/api/users", userRoutes);


app.get("/api/health", (req, res) => {
    res.json({
        status: "ok",
        message: "Library Seat & Resource Reservation API is running smoothly!",
        environment: process.env.NODE_ENV || "development",
        timestamp: new Date().toISOString()
    });
});


app.get("/api", (req, res) => {
    res.json({
        name: "Library Seat & Resource Reservation Backend API",
        version: "1.0.0",
        architecture: "MVC (Model-View-Controller)",
        endpoints: {
            auth: [
                "POST /api/auth/register",
                "POST /api/auth/login",
                "POST /api/auth/google",
                "POST /api/auth/forgot-password",
                "POST /api/auth/reset-password",
                "GET  /api/auth/me"
            ],
            resources: [
                "GET    /api/resources",
                "GET    /api/resources/:id",
                "POST   /api/resources (Admin)",
                "PUT    /api/resources/:id (Admin)",
                "DELETE /api/resources/:id (Admin)"
            ],
            reservations: [
                "GET /api/reservations",
                "GET /api/reservations/slots",
                "POST /api/reservations",
                "PUT /api/reservations/:id/cancel"
            ],
            queue: [
                "GET    /api/queue",
                "POST   /api/queue",
                "DELETE /api/queue/:id"
            ],
            users: [
                "GET /api/users/profile",
                "PUT /api/users/profile",
                "PUT /api/users/password",
                "GET /api/users/notifications",
                "PUT /api/users/notifications/:id/read",
                "PUT /api/users/notifications/read-all",
                "GET /api/users (Admin)"
            ]
        }
    });
});


app.use((req, res) => {
    res.status(404).json({ success: false, message: "API endpoint not found" });
});

app.use(errorHandler);

app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server running on http://0.0.0.0:${PORT} (NODE_ENV=${process.env.NODE_ENV || "development"})`);
});

module.exports = app;
