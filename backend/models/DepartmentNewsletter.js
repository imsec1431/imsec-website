import mongoose from "mongoose";

/* =========================================================
   DEPARTMENT NEWSLETTER
   Published every 6 months (two editions per year).
========================================================= */

export const NEWSLETTER_PERIODS = ["January - June", "July - December"];

const departmentNewsletterSchema = new mongoose.Schema(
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

    year: {
      type: Number,
      required: true,
      min: 1990,
      max: 2100,
    },

    period: {
      type: String,
      enum: NEWSLETTER_PERIODS,
      required: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    pdfUrl: {
      type: String,
      required: true,
      trim: true,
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

departmentNewsletterSchema.index({ department: 1, year: -1, period: -1 });

const DepartmentNewsletter = mongoose.model(
  "DepartmentNewsletter",
  departmentNewsletterSchema,
);

export default DepartmentNewsletter;
