const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
// const WebSocketService = require('./services/websocketService'); // Disabled for now

const app = express();
// const server = http.createServer(app); // Not needed without WebSocket

// Initialize WebSocket server (disabled for now)
// const webSocketService = new WebSocketService(server);

// Make WebSocket service available in routes (disabled for now)
// app.set('websocket', webSocketService);

app.use(express.json());
app.use(cors());

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/courses", require("./routes/courses"));
app.use("/api/bookings", require("./routes/bookings"));
app.use("/api/exams", require("./routes/exams"));
app.use("/api/notifications", require("./routes/notifications"));
app.use("/api/evaluations", require("./routes/evaluations"));
app.use("/api", require("./routes/dashboard"));

// Health check
app.get("/", (req, res) => {
  res.send("Course Platform Backend Running");
});

// WebSocket endpoint for testing (disabled for now)
// app.get("/ws-test", (req, res) => {
//   res.sendFile(__dirname + "/ws-test.html");
// });

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/courses";

mongoose
  .connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      // console.log(`WebSocket server listening on ws://localhost:${PORT}/ws`); // Disabled
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
  // Close server & exit process
  process.exit(1);
});

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
  // Close server & exit process
  process.exit(1);
});

// Handle server shutdown gracefully
process.on("SIGTERM", () => {
  console.log("SIGTERM received. Shutting down gracefully");
  process.exit(0);
});
