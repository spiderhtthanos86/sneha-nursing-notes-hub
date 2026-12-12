const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../.env") });
dotenv.config({ path: path.resolve(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const mongoose = require("mongoose");
const connectDB = require("./config/db");

const notesRoutes = require("./routes/notes");
const ordersRoutes = require("./routes/orders");
const adminRoutes = require("./routes/admin");
const youtubeRoutes = require("./routes/youtube");

const app = express();
app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: false,
  })
);

const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((s) => s.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("CORS origin not allowed"));
    },
    credentials: true,
  })
);

app.use(
  express.json({
    limit: "200kb",
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  })
);

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "Sneha e-Medical Classes – Nursing Notes Hub API",
    dbState: mongoose.connection.readyState,
    timestamp: new Date().toISOString(),
  });
});

async function requireDatabase(_req, res, next) {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(503).json({
      error: "Database connection unavailable. Check MONGODB_URI configuration.",
    });
  }
}

app.use("/api/notes", requireDatabase, notesRoutes);
app.use("/api/orders", requireDatabase, ordersRoutes);
app.use("/api/admin", requireDatabase, adminRoutes);
app.use("/api/youtube", youtubeRoutes);

app.use("/api/*", (_req, res) => {
  res.status(404).json({ error: "API route not found." });
});

app.use((err, _req, res, _next) => {
  console.error("API Error:", err.message || err);
  const status = err.statusCode || err.status || 500;
  res.status(status).json({
    error: status >= 500 ? "Internal server error. Please try again shortly." : err.message,
  });
});

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => {
    console.log(`Sneha Nursing Notes API running at http://localhost:${port}`);
  });
}

module.exports = app;
