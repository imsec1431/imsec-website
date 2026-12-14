import mongoose from "mongoose";

/* =========================================================
   DEPARTMENT MoU (Memorandum of Understanding)
========================================================= */

export const MOU_CATEGORIES = ["Industry", "Academic", "Research", "Other"];

const departmentMouSchema = new mongoose.Schema(
  {
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: true,
      index: true,
    },

    // Organization / Partner name
    organization: {
      type: String,
      required: true,
      trim: true,
    },

    // MoU title / focus area
    title: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      enum: MOU_CATEGORIES,
      default: "Industry",
    },

    year: {
      type: Number,
      required: true,
      min: 1990,
      max: 2100,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    // MoU document link (View / Download)
    pdfUrl: {
      type: String,
      trim: true,
      default: "",
    },

    // Partner logo (Cloudinary)
    logo: {
      type: String,
      trim: true,
      default: "",
    },

    logoPublicId: {
      type: String,
      trim: true,
      default: "",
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

departmentMouSchema.index({ department: 1, order: 1, year: -1 });

const DepartmentMou = mongoose.model("DepartmentMou", departmentMouSchema);

export default DepartmentMou;
