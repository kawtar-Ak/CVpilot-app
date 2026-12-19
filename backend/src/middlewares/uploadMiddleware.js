const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

// backend/uploads/photos
const PHOTO_DIR = path.join(__dirname, "..", "..", "uploads", "photos");
fs.mkdirSync(PHOTO_DIR, { recursive: true });

// L'extension vient du type MIME, jamais du nom envoyé par l'utilisateur
const MIME_TO_EXT = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp"
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, PHOTO_DIR),
  filename: (req, file, cb) => {
    const random = crypto.randomBytes(8).toString("hex");
    cb(null, `${req.user._id}-${random}${MIME_TO_EXT[file.mimetype]}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (MIME_TO_EXT[file.mimetype]) return cb(null, true);
  const error = new Error("Format non autorisé (jpg, png ou webp uniquement)");
  error.statusCode = 400;
  cb(error);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024, files: 1 } // 2 Mo, un seul fichier
});

// Enveloppe pour transformer les erreurs de multer en réponses JSON propres
const uploadPhoto = (req, res, next) => {
  upload.single("photo")(req, res, (err) => {
    if (!err) return next();

    if (err.code === "LIMIT_FILE_SIZE") {
      return res
        .status(400)
        .json({ success: false, message: "Image trop lourde (2 Mo maximum)" });
    }
    if (err instanceof multer.MulterError) {
      return res.status(400).json({
        success: false,
        message: "Fichier invalide : envoyez une seule image dans le champ « photo »"
      });
    }
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.statusCode ? err.message : "Erreur lors de l'envoi"
    });
  });
};

module.exports = { uploadPhoto };