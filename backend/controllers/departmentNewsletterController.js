import mongoose from "mongoose";
import DepartmentNewsletter, {
  NEWSLETTER_PERIODS,
} from "../models/DepartmentNewsletter.js";
import Department from "../models/Department.js";

// Newest first: year desc, then July-December before January-June.
const SORT = { year: -1, period: -1, order: 1, createdAt: -1 };

const isValidUrl = (value) => /^https?:\/\/\S+$/i.test(String(value || "").trim());

/* Validate and normalise the editable fields. Returns { data } or { error }. */
const buildPayload = (body, { partial = false } = {}) => {
  const data = {};
  const has = (key) => body[key] !== undefined;

  if (!partial || has("title")) {
    const title = String(body.title || "").trim();
    if (!title) return { error: "Newsletter title is required" };
    data.title = title;
  }

  if (!partial || has("year")) {
    const year = Number(body.year);
    if (!Number.isInteger(year) || year < 1990 || year > 2100) {
      return { error: "Please enter a valid year" };
    }
    data.year = year;
  }

  if (!partial || has("period")) {
    if (!NEWSLETTER_PERIODS.includes(body.period)) {
      return { error: `Edition must be one of: ${NEWSLETTER_PERIODS.join(", ")}` };
    }
    data.period = body.period;
  }

  if (!partial || has("pdfUrl")) {
    if (!isValidUrl(body.pdfUrl)) {
      return { error: "A valid PDF link (http/https) is required" };
    }
    data.pdfUrl = String(body.pdfUrl).trim();
  }

  if (has("description")) data.description = String(body.description || "").trim();
  if (has("order")) data.order = Number(body.order) || 0;
  if (has("isActive")) data.isActive = body.isActive === true || body.isActive === "true";

  return { data };
};

/* =========================================================
   GET ALL NEWSLETTERS FOR A DEPARTMENT (ADMIN)
   GET /api/department-newsletters/department/:departmentId
========================================================= */

export const getDepartmentNewsletters = async (req, res) => {
  try {
    const { departmentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(departmentId)) {
      return res.status(400).json({ success: false, message: "Invalid department id" });
    }

    const newsletters = await DepartmentNewsletter.find({
      department: departmentId,
    }).sort(SORT);

    return res.status(200).json({ success: true, data: newsletters });
  } catch (error) {
    console.error("Error fetching department newsletters:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch department newsletters",
    });
  }
};

/* =========================================================
   PUBLIC: ACTIVE NEWSLETTERS BY DEPARTMENT SLUG
   GET /api/department-newsletters/slug/:slug
========================================================= */

export const getPublicDepartmentNewsletters = async (req, res) => {
  try {
    const department = await Department.findOne({ slug: req.params.slug })
      .select("_id name slug")
      .lean();

    if (!department) {
      return res.status(404).json({ success: false, message: "Department not found" });
    }

    const newsletters = await DepartmentNewsletter.find({
      department: department._id,
      isActive: true,
    })
      .sort(SORT)
      .lean();

    return res.status(200).json({ success: true, department, data: newsletters });
  } catch (error) {
    console.error("Error fetching public department newsletters:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch department newsletters",
    });
  }
};

/* =========================================================
   GET SINGLE NEWSLETTER
   GET /api/department-newsletters/:id
========================================================= */

export const getDepartmentNewsletterById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid newsletter id" });
    }

    const newsletter = await DepartmentNewsletter.findById(req.params.id);

    if (!newsletter) {
      return res.status(404).json({ success: false, message: "Newsletter not found" });
    }

    return res.status(200).json({ success: true, data: newsletter });
  } catch (error) {
    console.error("Error fetching department newsletter:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch newsletter" });
  }
};

/* =========================================================
   CREATE NEWSLETTER
   POST /api/department-newsletters
========================================================= */

export const createDepartmentNewsletter = async (req, res) => {
  try {
    const { department } = req.body;

    if (!department || !mongoose.Types.ObjectId.isValid(department)) {
      return res.status(400).json({ success: false, message: "Department is required" });
    }

    const departmentExists = await Department.exists({ _id: department });
    if (!departmentExists) {
      return res.status(404).json({ success: false, message: "Department not found" });
    }

    const { data, error } = buildPayload(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const newsletter = await DepartmentNewsletter.create({ ...data, department });

    return res.status(201).json({
      success: true,
      message: "Newsletter created successfully",
      data: newsletter,
    });
  } catch (error) {
    console.error("Error creating department newsletter:", error);
    return res.status(500).json({ success: false, message: "Failed to create newsletter" });
  }
};

/* =========================================================
   UPDATE NEWSLETTER
   PUT /api/department-newsletters/:id
   (department cannot be changed)
========================================================= */

export const updateDepartmentNewsletter = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid newsletter id" });
    }

    const { data, error } = buildPayload(req.body, { partial: true });
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const newsletter = await DepartmentNewsletter.findByIdAndUpdate(
      req.params.id,
      data,
      { new: true, runValidators: true },
    );

    if (!newsletter) {
      return res.status(404).json({ success: false, message: "Newsletter not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Newsletter updated successfully",
      data: newsletter,
    });
  } catch (error) {
    console.error("Error updating department newsletter:", error);
    return res.status(500).json({ success: false, message: "Failed to update newsletter" });
  }
};

/* =========================================================
   DELETE NEWSLETTER
   DELETE /api/department-newsletters/:id
========================================================= */

export const deleteDepartmentNewsletter = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid newsletter id" });
    }

    const newsletter = await DepartmentNewsletter.findByIdAndDelete(req.params.id);

    if (!newsletter) {
      return res.status(404).json({ success: false, message: "Newsletter not found" });
    }

    return res.status(200).json({ success: true, message: "Newsletter deleted successfully" });
  } catch (error) {
    console.error("Error deleting department newsletter:", error);
    return res.status(500).json({ success: false, message: "Failed to delete newsletter" });
  }
};
