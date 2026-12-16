import express from "express";

import { getDashboardSummary } from "../controllers/dashboardController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

/* GET /api/dashboard/summary – admin dashboard counts (any logged-in admin) */
router.get("/summary", protect, getDashboardSummary);

export default router;
