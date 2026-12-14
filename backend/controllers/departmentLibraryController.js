import mongoose from "mongoose";
import DepartmentLibraryResource, {
  LIBRARY_CATEGORIES,
} from "../models/DepartmentLibraryResource.js";
import Department from "../models/Department.js";

const SORT = { order: 1, uploadedOn: -1, createdAt: -1 };

const isValidUrl = (value) => /^https?:\/\/\S+$/i.test(String(value || "").trim());

/* Validate and normalise editable fields. Returns { data } or { error }. */
const buildPayload = (body, { partial = false } = {}) => {
  const data = {};
  const has = (key) => body[key] !== undefined;

  if (!partial || has("title")) {
    const title = String(body.title || "").trim();
    if (!title) return { error: "Resource title is required" };
    data.title = title;
  }

  if (!partial || has("fileUrl")) {
    if (!isValidUrl(body.fileUrl)) {
      return { error: "A valid resource link (http/https) is required" };
    }
    data.fileUrl = String(body.fileUrl).trim();
  }

  if (has("category")) {
    if (!LIBRARY_CATEGORIES.includes(body.category)) {
      return { error: `Category must be one of: ${LIBRARY_CATEGORIES.join(", ")}` };
    }
    data.category = body.category;
  }

  if (has("semester")) {
    const semester = Number(body.semester) || 0;
    if (!Number.isInteger(semester) || semester < 0 || semester > 8) {
      return { error: "Semester must be between 1 and 8" };
    }
    data.semester = semester;
  }

  if (has("uploadedOn") && body.uploadedOn) {
    const date = new Date(body.uploadedOn);
    if (Number.isNaN(date.getTime())) return { error: "Invalid upload date" };
    data.uploadedOn = date;
  }

  if (has("author")) data.author = String(body.author || "").trim();
  if (has("description")) data.description = String(body.description || "").trim();
  if (has("order")) data.order = Number(body.order) || 0;
  if (has("isActive")) data.isActive = body.isActive === true || body.isActive === "true";

  return { data };
};

/* =========================================================
   ADMIN: ALL RESOURCES FOR A DEPARTMENT
   GET /api/department-library/department/:departmentId
========================================================= */

export const getDepartmentLibraryResources = async (req, res) => {
  try {
    const { departmentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(departmentId)) {
      return res.status(400).json({ success: false, message: "Invalid department id" });
    }

    const resources = await DepartmentLibraryResource.find({
      department: departmentId,
    }).sort(SORT);

    return res.status(200).json({ success: true, data: resources });
  } catch (error) {
    console.error("Error fetching department library resources:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch library resources" });
  }
};

/* =========================================================
   PUBLIC: ACTIVE RESOURCES BY DEPARTMENT SLUG
   GET /api/department-library/slug/:slug
========================================================= */

export const getPublicDepartmentLibraryResources = async (req, res) => {
  try {
    const department = await Department.findOne({ slug: req.params.slug })
      .select("_id name slug")
      .lean();

    if (!department) {
      return res.status(404).json({ success: false, message: "Department not found" });
    }

    const resources = await DepartmentLibraryResource.find({
      department: department._id,
      isActive: true,
    })
      .sort(SORT)
      .lean();

    return res.status(200).json({ success: true, department, data: resources });
  } catch (error) {
    console.error("Error fetching public department library resources:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch library resources" });
  }
};

/* =========================================================
   ADMIN: SINGLE RESOURCE
   GET /api/department-library/:id
========================================================= */

export const getDepartmentLibraryResourceById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid resource id" });
    }

    const resource = await DepartmentLibraryResource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({ success: false, message: "Resource not found" });
    }

    return res.status(200).json({ success: true, data: resource });
  } catch (error) {
    console.error("Error fetching department library resource:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch resource" });
  }
};

/* =========================================================
   CREATE RESOURCE
   POST /api/department-library
========================================================= */

export const createDepartmentLibraryResource = async (req, res) => {
  try {
    const { department } = req.body;

    if (!department || !mongoose.Types.ObjectId.isValid(department)) {
      return res.status(400).json({ success: false, message: "Department is required" });
    }

    if (!(await Department.exists({ _id: department }))) {
      return res.status(404).json({ success: false, message: "Department not found" });
    }

    const { data, error } = buildPayload(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const resource = await DepartmentLibraryResource.create({ ...data, department });

    return res.status(201).json({
      success: true,
      message: "Resource created successfully",
      data: resource,
    });
  } catch (error) {
    console.error("Error creating department library resource:", error);
    return res.status(500).json({ success: false, message: "Failed to create resource" });
  }
};

/* =========================================================
   UPDATE RESOURCE
   PUT /api/department-library/:id
========================================================= */

export const updateDepartmentLibraryResource = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid resource id" });
    }

    const { data, error } = buildPayload(req.body, { partial: true });
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const resource = await DepartmentLibraryResource.findByIdAndUpdate(
      req.params.id,
      data,
      { new: true, runValidators: true },
    );

    if (!resource) {
      return res.status(404).json({ success: false, message: "Resource not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Resource updated successfully",
      data: resource,
    });
  } catch (error) {
    console.error("Error updating department library resource:", error);
    return res.status(500).json({ success: false, message: "Failed to update resource" });
  }
};

/* =========================================================
   DELETE RESOURCE
   DELETE /api/department-library/:id
========================================================= */

export const deleteDepartmentLibraryResource = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid resource id" });
    }

    const resource = await DepartmentLibraryResource.findByIdAndDelete(req.params.id);

    if (!resource) {
      return res.status(404).json({ success: false, message: "Resource not found" });
    }

    return res.status(200).json({ success: true, message: "Resource deleted successfully" });
  } catch (error) {
    console.error("Error deleting department library resource:", error);
    return res.status(500).json({ success: false, message: "Failed to delete resource" });
  }
};
