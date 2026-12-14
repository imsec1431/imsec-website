import express from "express";

import {
  getDepartmentNewsletters,
  getPublicDepartmentNewsletters,
  getDepartmentNewsletterById,
  createDepartmentNewsletter,
  updateDepartmentNewsletter,
  deleteDepartmentNewsletter,
} from "../controllers/departmentNewsletterController.js";

import { protect } from "../middleware/authMiddleware.js";
import { requireDepartmentPermission } from "../middleware/permissionMiddleware.js";

const router = express.Router();

/* Permission: Department → Newsletter → Newsletter */
const canManage = requireDepartmentPermission("newsletter", "newsletter");

// PUBLIC: GET /api/department-newsletters/slug/:slug (active only)
router.get("/slug/:slug", getPublicDepartmentNewsletters);

// ADMIN: GET /api/department-newsletters/department/:departmentId (all)
router.get("/department/:departmentId", protect, canManage, getDepartmentNewsletters);

// ADMIN: GET /api/department-newsletters/:id
router.get("/:id", protect, canManage, getDepartmentNewsletterById);

// ADMIN: POST /api/department-newsletters
router.post("/", protect, canManage, createDepartmentNewsletter);

// ADMIN: PUT /api/department-newsletters/:id
router.put("/:id", protect, canManage, updateDepartmentNewsletter);

// ADMIN: DELETE /api/department-newsletters/:id
router.delete("/:id", protect, canManage, deleteDepartmentNewsletter);

export default router;
