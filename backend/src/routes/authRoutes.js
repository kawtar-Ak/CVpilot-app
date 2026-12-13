const express = require("express");
const { body } = require("express-validator");
const { register, login, logout } = require("../controllers/authController");
const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

router.post(
  "/register",
  [
    body("firstName").isString().trim().notEmpty().withMessage("Le prénom est obligatoire"),
    body("lastName").isString().trim().notEmpty().withMessage("Le nom est obligatoire"),
    body("email").isEmail().withMessage("Email invalide"),
    body("password")
      .isString()
      .isLength({ min: 8 })
      .withMessage("Le mot de passe doit contenir au moins 8 caractères"),
    body("phone").optional().isString().trim()
  ],
  register
);

router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Email invalide"),
    body("password").isString().notEmpty().withMessage("Le mot de passe est obligatoire")
  ],
  login
);

router.post("/logout", protect, logout);

module.exports = router;