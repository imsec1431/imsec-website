import fs from "fs";
import mongoose from "mongoose";
import DepartmentMou, { MOU_CATEGORIES } from "../models/DepartmentMou.js";
import Department from "../models/Department.js";
import cloudinary3 from "../config/cloudinaryConfig3.js";

const SORT = { order: 1, year: -1, createdAt: -1 };
const LOGO_FOLDER = "department-mous";
const MAX_LOGO_BYTES = 50 * 1024; // 50 KB
const LOGO_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

/* Returns an error message if the uploaded logo is not acceptable. */
const checkLogo = (file) => {
  if (!file) return null;
  if (!LOGO_TYPES.includes(String(file.mimetype).toLowerCase())) {
    return "Logo must be a JPG, PNG or WEBP image";
  }
  if (file.size > MAX_LOGO_BYTES) {
    return "Logo must be 50 KB or smaller";
  }
  return null;
};

const isValidUrl = (value) => /^https?:\/\/\S+$/i.test(String(value || "").trim());

const removeTempFile = (file) => {
  if (file?.path && fs.existsSync(file.path)) {
    fs.unlinkSync(file.path);
  }
};

const destroyLogo = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary3.uploader.destroy(publicId);
  } catch (error) {
    console.error("Failed to delete MoU logo from Cloudinary:", error.message);
  }
};

/* Validate and normalise editable fields. Returns { data } or { error }. */
const buildPayload = (body, { partial = false } = {}) => {
  const data = {};
  const has = (key) => body[key] !== undefined;

  if (!partial || has("organization")) {
    const organization = String(body.organization || "").trim();
    if (!organization) return { error: "Organization / Partner name is required" };
    data.organization = organization;
  }

  if (!partial || has("title")) {
    const title = String(body.title || "").trim();
    if (!title) return { error: "MoU title / focus area is required" };
    data.title = title;
  }

  if (!partial || has("year")) {
    const year = Number(body.year);
    if (!Number.isInteger(year) || year < 1990 || year > 2100) {
      return { error: "Please enter a valid year" };
    }
    data.year = year;
  }

  if (has("category")) {
    if (!MOU_CATEGORIES.includes(body.category)) {
      return { error: `Category must be one of: ${MOU_CATEGORIES.join(", ")}` };
    }
    data.category = body.category;
  }

  if (has("pdfUrl")) {
    const pdfUrl = String(body.pdfUrl || "").trim();
    if (pdfUrl && !isValidUrl(pdfUrl)) {
      return { error: "MoU document link must start with http:// or https://" };
    }
    data.pdfUrl = pdfUrl;
  }

  if (has("description")) data.description = String(body.description || "").trim();
  if (has("order")) data.order = Number(body.order) || 0;
  if (has("isActive")) data.isActive = body.isActive === true || body.isActive === "true";

  return { data };
};

/* =========================================================
   ADMIN: ALL MoUs FOR A DEPARTMENT
   GET /api/department-mous/department/:departmentId
========================================================= */

export const getDepartmentMous = async (req, res) => {
  try {
    const { departmentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(departmentId)) {
      return res.status(400).json({ success: false, message: "Invalid department id" });
    }

    const mous = await DepartmentMou.find({ department: departmentId }).sort(SORT);

    return res.status(200).json({ success: true, data: mous });
  } catch (error) {
    console.error("Error fetching department MoUs:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch MoUs" });
  }
};

/* =========================================================
   PUBLIC: ACTIVE MoUs BY DEPARTMENT SLUG
   GET /api/department-mous/slug/:slug
========================================================= */

export const getPublicDepartmentMous = async (req, res) => {
  try {
    const department = await Department.findOne({ slug: req.params.slug })
      .select("_id name slug")
      .lean();

    if (!department) {
      return res.status(404).json({ success: false, message: "Department not found" });
    }

    const mous = await DepartmentMou.find({
      department: department._id,
      isActive: true,
    })
      .select("-logoPublicId")
      .sort(SORT)
      .lean();

    return res.status(200).json({ success: true, department, data: mous });
  } catch (error) {
    console.error("Error fetching public department MoUs:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch MoUs" });
  }
};

/* =========================================================
   ADMIN: SINGLE MoU
   GET /api/department-mous/:id
========================================================= */

export const getDepartmentMouById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid MoU id" });
    }

    const mou = await DepartmentMou.findById(req.params.id);

    if (!mou) {
      return res.status(404).json({ success: false, message: "MoU not found" });
    }

    return res.status(200).json({ success: true, data: mou });
  } catch (error) {
    console.error("Error fetching department MoU:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch MoU" });
  }
};

/* =========================================================
   CREATE MoU  (multipart: optional "logo" image)
   POST /api/department-mous
========================================================= */

export const createDepartmentMou = async (req, res) => {
  try {
    const department = req.body.department || req.body.departmentId;

    if (!department || !mongoose.Types.ObjectId.isValid(department)) {
      removeTempFile(req.file);
      return res.status(400).json({ success: false, message: "Department is required" });
    }

    if (!(await Department.exists({ _id: department }))) {
      removeTempFile(req.file);
      return res.status(404).json({ success: false, message: "Department not found" });
    }

    const logoError = checkLogo(req.file);
    if (logoError) {
      removeTempFile(req.file);
      return res.status(400).json({ success: false, message: logoError });
    }

    const { data, error } = buildPayload(req.body);
    if (error) {
      removeTempFile(req.file);
      return res.status(400).json({ success: false, message: error });
    }

    if (req.file) {
      const uploaded = await cloudinary3.uploader.upload(req.file.path, {
        folder: LOGO_FOLDER,
      });
      data.logo = uploaded.secure_url;
      data.logoPublicId = uploaded.public_id;
      removeTempFile(req.file);
    }

    const mou = await DepartmentMou.create({ ...data, department });

    return res.status(201).json({
      success: true,
      message: "MoU created successfully",
      data: mou,
    });
  } catch (error) {
    removeTempFile(req.file);
    console.error("Error creating department MoU:", error);
    return res.status(500).json({ success: false, message: "Failed to create MoU" });
  }
};

/* =========================================================
   UPDATE MoU  (multipart: optional new "logo", removeLogo=true)
   PUT /api/department-mous/:id
========================================================= */

export const updateDepartmentMou = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      removeTempFile(req.file);
      return res.status(400).json({ success: false, message: "Invalid MoU id" });
    }

    const mou = await DepartmentMou.findById(req.params.id);
    if (!mou) {
      removeTempFile(req.file);
      return res.status(404).json({ success: false, message: "MoU not found" });
    }

    const logoError = checkLogo(req.file);
    if (logoError) {
      removeTempFile(req.file);
      return res.status(400).json({ success: false, message: logoError });
    }

    const { data, error } = buildPayload(req.body, { partial: true });
    if (error) {
      removeTempFile(req.file);
      return res.status(400).json({ success: false, message: error });
    }

    if (req.file) {
      const uploaded = await cloudinary3.uploader.upload(req.file.path, {
        folder: LOGO_FOLDER,
      });
      removeTempFile(req.file);
      await destroyLogo(mou.logoPublicId);
      data.logo = uploaded.secure_url;
      data.logoPublicId = uploaded.public_id;
    } else if (req.body.removeLogo === "true" || req.body.removeLogo === true) {
      await destroyLogo(mou.logoPublicId);
      data.logo = "";
      data.logoPublicId = "";
    }

    Object.assign(mou, data);
    await mou.save();

    return res.status(200).json({
      success: true,
      message: "MoU updated successfully",
      data: mou,
    });
  } catch (error) {
    removeTempFile(req.file);
    console.error("Error updating department MoU:", error);
    return res.status(500).json({ success: false, message: "Failed to update MoU" });
  }
};

/* =========================================================
   DELETE MoU
   DELETE /api/department-mous/:id
========================================================= */

export const deleteDepartmentMou = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid MoU id" });
    }

    const mou = await DepartmentMou.findByIdAndDelete(req.params.id);

    if (!mou) {
      return res.status(404).json({ success: false, message: "MoU not found" });
    }

    await destroyLogo(mou.logoPublicId);

    return res.status(200).json({ success: true, message: "MoU deleted successfully" });
  } catch (error) {
    console.error("Error deleting department MoU:", error);
    return res.status(500).json({ success: false, message: "Failed to delete MoU" });
  }
};
