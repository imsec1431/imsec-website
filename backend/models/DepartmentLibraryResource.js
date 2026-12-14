import mongoose from "mongoose";

/* =========================================================
   DEPARTMENT LIBRARY RESOURCE
   E-books, question papers, lab manuals, notes, etc.
========================================================= */

export const LIBRARY_CATEGORIES = [
  "E-Book",
  "Question Paper",
  "Lab Manual",
  "Study Material",
  "Lecture Note",
  "Presentation",
  "Project Report",
  "Other",
];

const departmentLibraryResourceSchema = new mongoose.Schema(
  {
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    author: {
      type: String,
      trim: true,
      default: "",
    },

    category: {
      type: String,
      enum: LIBRARY_CATEGORIES,
      default: "Study Material",
    },

    // 0 = not semester specific, otherwise 1-8
    semester: {
      type: Number,
      min: 0,
      max: 8,
      default: 0,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    // Resource file link (View / Download)
    fileUrl: {
      type: String,
      required: true,
      trim: true,
    },

    uploadedOn: {
      type: Date,
      default: Date.now,
    },

    order: {
      type: Number,
      default: 0,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

departmentLibraryResourceSchema.index({ department: 1, uploadedOn: -1 });

const DepartmentLibraryResource = mongoose.model(
  "DepartmentLibraryResource",
  departmentLibraryResourceSchema,
);

export default DepartmentLibraryResource;
