
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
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
