import express from "express";
import cors from "cors";

import initDatabase from "./db/init.js";
import taskRoutes from "./routes/tasks.js";
import categoryRoutes from "./routes/categoryRoutes.js";

const app = express();
const PORT = 3000;

initDatabase();

// 1. Global middleware MUST come before routes
app.use(
  cors({
    origin: "http://localhost:5173",
  })
);
app.use(express.json());

// 2. Mount all routes after express.json() and before app.listen()
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "API running",
  });
});

app.use("/api/tasks", taskRoutes);
app.use("/api/categories", categoryRoutes);

// 3. Start server last
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});