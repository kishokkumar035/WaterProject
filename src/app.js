const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");

const app = express();

// Allow localhost in dev + any Vercel deployment URL in production
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  // Vercel preview and production URLs — allow all subdomains of vercel.app
  /\.vercel\.app$/,
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true); // allow non-browser requests
      const allowed = allowedOrigins.some((o) =>
        typeof o === "string" ? o === origin : o.test(origin)
      );
      if (allowed) return callback(null, true);
      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.use("/products", require("./routes/productRoutes"));
app.use("/auth", require("./routes/authRoutes"));
app.use("/orders", require("./routes/orderRoutes"));
app.use("/admin", require("./routes/adminRoutes"));
app.use("/feedback", require("./routes/feedbackRoutes"));
app.use("/settings", require("./routes/settingRoutes"));

app.get("/", (req, res) => {
  res.send("Mineral Water Supply API is Running!");
});

app.use((req, res) => {
  res.status(404).json({ message: "API endpoint not found" });
});

module.exports = app;
