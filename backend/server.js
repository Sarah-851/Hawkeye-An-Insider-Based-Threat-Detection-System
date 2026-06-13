const express = require("express");
const app = express();
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

const { connectProducer, sendToKafka } = require("./kafka/producer");

connectProducer();

// Load .env
dotenv.config();

// Middleware
app.use(express.json());
app.use(cors({
  origin: function (origin, callback) {
    if (
      !origin || // Postman, curl
      origin.startsWith("chrome-extension://") ||
      origin === "http://localhost:8080"
    ) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true
}));
app.use(cookieParser());

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB Connected Successfully"))
  .catch((err) => console.log("MongoDB Connection Error:", err));

// Root Route
app.get("/", (req, res) => {
  res.send("Backend is running successfully!");
});

// ================= EXISTING ROUTES =================

// Auth Routes
const authRoute = require("./routes/auth");
app.use("/auth", authRoute);

// Python ML Routes
const analyzeRoute = require("./routes/analyze");
app.use("/api/analyze", analyzeRoute);

// ================= NEW AGENT ROUTE =================

// Agent Email Logs Route
const emailLogRoutes = require("./routes/emailLogs");
app.use("/api/logs", emailLogRoutes);

app.use("/api/enriched", require("./routes/enrichedEmail"));

const usbLogsRoute = require("./routes/usbLogs");
app.use("/api/logs", usbLogsRoute);

const downloadLogsRoute = require("./routes/downloadLogs");
app.use("/api/logs", downloadLogsRoute);

// ================= SERVER =================

const PORT = process.env.PORT || 8000;
app.listen(PORT, () =>
  console.log(`🚀 Backend running on http://127.0.0.1:${PORT}`)
);
