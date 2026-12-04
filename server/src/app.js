import express from "express";
import cors from "cors";

import initDatabase from "./db/init.js";
import taskRoutes from "./routes/tasks.js";
import categoryRoutes from "./routes/categoryRoutes.js";

const app = express();
const PORT = 3000;

initDatabase();

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "API running",
  });
});

app.use("/api/tasks", taskRoutes);
app.use("/api/categories", categoryRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});