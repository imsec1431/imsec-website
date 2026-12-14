import fs from "fs";
import path from "path";
import multer from "multer";

export const ALUMNI_UPLOAD_DIR = path.join(
  process.cwd(),
  "uploads",
  "department-alumni",
);
export const ALUMNI_UPLOAD_URL = "/uploads/department-alumni";
export const ALUMNI_MAX_IMAGE_BYTES = 100 * 1024;

fs.mkdirSync(ALUMNI_UPLOAD_DIR, { recursive: true });

const ALLOWED_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const ALLOWED_EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, ALUMNI_UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `alumni-${unique}${ext}`);
  },
});

const uploader = multer({
  storage,
  limits: { fileSize: ALUMNI_MAX_IMAGE_BYTES, files: 2 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    if (ALLOWED_TYPES.has(String(file.mimetype).toLowerCase()) && ALLOWED_EXT.has(ext)) {
      return cb(null, true);
    }
    cb(new Error("Only JPG, JPEG, PNG and WEBP images are allowed."));
  },
}).fields([
  { name: "image", maxCount: 1 },
  { name: "companyLogo", maxCount: 1 },
]);

/* Public path of an uploaded field ("image" / "companyLogo"), if any. */
export const uploadedPath = (req, field) => {
  const file = req.files?.[field]?.[0];
  return file ? `${ALUMNI_UPLOAD_URL}/${file.filename}` : "";
};

/* Deletes a stored alumni image (only files inside our own folder). */
export const removeAlumniImage = (imagePath) => {
  if (!imagePath || !String(imagePath).startsWith(`${ALUMNI_UPLOAD_URL}/`)) return;
  const fileName = path.basename(imagePath);
  fs.unlink(path.join(ALUMNI_UPLOAD_DIR, fileName), () => {});
};

/* Multer wrapper: JSON errors, and removes the uploaded file if the request fails later. */
export const alumniImageUpload = (req, res, next) => {
  uploader(req, res, (err) => {
    if (err) {
      const message =
        err.code === "LIMIT_FILE_SIZE"
          ? "Each image must be 100 KB or less."
          : err.message || "Image upload failed.";
      return res.status(400).json({ success: false, message });
    }

    const files = Object.values(req.files || {}).flat();

    if (files.length) {
      res.on("finish", () => {
        if (res.statusCode >= 400) {
          files.forEach((file) => fs.unlink(file.path, () => {}));
        }
      });
    }

    next();
  });
};
