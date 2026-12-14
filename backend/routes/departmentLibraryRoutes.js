import express from "express";

import {
  getDepartmentLibraryResources,
  getPublicDepartmentLibraryResources,
  getDepartmentLibraryResourceById,
  createDepartmentLibraryResource,
  updateDepartmentLibraryResource,
  deleteDepartmentLibraryResource,
} from "../controllers/departmentLibraryController.js";

import { protect } from "../middleware/authMiddleware.js";
import { requireDepartmentPermission } from "../middleware/permissionMiddleware.js";

const router = express.Router();

/* Permission: Department → Department Library → Library Resources */
const canManage = requireDepartmentPermission("department-library", "library-resources");

// PUBLIC: GET /api/department-library/slug/:slug (active only)
router.get("/slug/:slug", getPublicDepartmentLibraryResources);

// ADMIN: GET /api/department-library/department/:departmentId (all)
router.get("/department/:departmentId", protect, canManage, getDepartmentLibraryResources);

// ADMIN: GET /api/department-library/:id
router.get("/:id", protect, canManage, getDepartmentLibraryResourceById);

// ADMIN: POST /api/department-library
router.post("/", protect, canManage, createDepartmentLibraryResource);

// ADMIN: PUT /api/department-library/:id
router.put("/:id", protect, canManage, updateDepartmentLibraryResource);

// ADMIN: DELETE /api/department-library/:id
router.delete("/:id", protect, canManage, deleteDepartmentLibraryResource);

export default router;
