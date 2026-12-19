const express = require("express");
const { protect } = require("../middlewares/authMiddleware");
const { uploadPhoto: handleUpload } = require("../middlewares/uploadMiddleware");
const { uploadPhoto } = require("../controllers/uploadController");

const router = express.Router();

// protect AVANT multer : un visiteur non connecté ne peut rien écrire sur le disque
router.post("/photo", protect, handleUpload, uploadPhoto);

module.exports = router;