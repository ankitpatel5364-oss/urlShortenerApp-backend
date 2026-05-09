const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const urlRoutes = require("./routes/routes.js");
const { connectRedis } = require("./config/redis.js");
const connectDB = require("./config/db.js"); // 🔥 MUST
const { worker } = require("./queue/worker.js");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/", urlRoutes);

app.use(
  "/",
  (req, res, next) => {
    console.log("API HIT 🔥", req.url);
    next();
  },
  urlRoutes,
);

// DB + Redis + Server start
const startServer = async () => {
  try {
    await connectDB();
    console.log("MongoDB Connected...");

    await connectRedis(); // ✅ now valid

    worker();

    // const PORT = 2000;
    // app.listen(PORT, () => {
    //   console.log(`Server is running on port ${PORT}`);
    // });
app.listen(process.env.PORT);
  } catch (err) {
    console.error("Startup error:", err);
  }
};

startServer();

// Basic Route
app.get("/", (req, res) => {
  res.send("URL Shortener Backend is Running!");
});
