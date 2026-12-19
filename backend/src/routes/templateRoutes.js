const express = require("express");
const { protect } = require("../middlewares/authMiddleware");
const { list } = require("../controllers/templateController");

const router = express.Router();

router.get("/", protect, list);

module.exports = router;