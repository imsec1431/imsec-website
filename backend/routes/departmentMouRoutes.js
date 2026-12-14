import express from "express";

import {
  getDepartmentMous,
  getPublicDepartmentMous,
  getDepartmentMouById,
  createDepartmentMou,
  updateDepartmentMou,
  deleteDepartmentMou,
} from "../controllers/departmentMouController.js";

import upload from "../middleware/multerMiddleware.js";
import { validateUploadedFiles } from "../middleware/validateUploadedFiles.js";
import { protect } from "../middleware/authMiddleware.js";
import { requireDepartmentPermission } from "../middleware/permissionMiddleware.js";

const router = express.Router();

/* Permission: Department → MoUs → MoUs */
const canManage = requireDepartmentPermission("mous", "mous");

// PUBLIC: GET /api/department-mous/slug/:slug (active only)
router.get("/slug/:slug", getPublicDepartmentMous);

// ADMIN: GET /api/department-mous/department/:departmentId (all)
router.get("/department/:departmentId", protect, canManage, getDepartmentMous);

// ADMIN: GET /api/department-mous/:id
router.get("/:id", protect, canManage, getDepartmentMouById);

/*
 * Multer runs before the permission check so that req.body.department
 * (multipart form field) is available to resolve the Sub Admin department.
 */

// ADMIN: POST /api/department-mous
router.post(
  "/",
  protect,
  upload.single("logo"),
  validateUploadedFiles,
  canManage,
  createDepartmentMou,
);

// ADMIN: PUT /api/department-mous/:id
router.put(
  "/:id",
  protect,
  upload.single("logo"),
  validateUploadedFiles,
  canManage,
  updateDepartmentMou,
);

// ADMIN: DELETE /api/department-mous/:id
router.delete("/:id", protect, canManage, deleteDepartmentMou);

export default router;
