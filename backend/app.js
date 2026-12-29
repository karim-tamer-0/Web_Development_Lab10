const express = require("express");
const cors = require("cors");
const courseRouter = require("./routes/courseRouter");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check route (Required for Lab Task 5)
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

// Course routes
app.use("/api/courses", courseRouter);

// Home route
app.get("/", (req, res) => {
  res.send("Welcome to Course Management API");
});

module.exports = app;