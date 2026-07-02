import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/authRoutes.js";
import cafeRoutes from "./routes/cafeRoutes.js";
import criteriaRoutes from "./routes/criteriaRoutes.js";
import cafeCriteriaValueRoutes from "./routes/cafeCriteriaValueRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";
import tenantRoutes from "./routes/tenantRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import favoriteRoutes from "./routes/favoriteRoute.js";
import activityLogRoutes from "./routes/activityLogRoute.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.send("Hello Ini Caffe Rank!");
});

// Routes
app.use("/auth", authRoutes);
app.use("/cafes", cafeRoutes);
app.use("/criterias", criteriaRoutes);
app.use("/cafe-values", cafeCriteriaValueRoutes);
app.use("/recommendations", recommendationRoutes);
app.use("/tenants", tenantRoutes)
app.use("/users", userRoutes);
app.use("/favorites", favoriteRoutes);
app.use("/activity-logs", activityLogRoutes);

// Port
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});