const express = require("express");
const { body } = require("express-validator");
const {
  getProfile,
  updateProfile,
  changePassword,
  deleteAccount
} = require("../controllers/userController");
const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

// Toutes les routes ci-dessous exigent un JWT valide
router.use(protect);

router.get("/me", getProfile);

router.put(
  "/me",
  [
    body("firstName").optional().trim().notEmpty().withMessage("Prénom invalide"),
    body("lastName").optional().trim().notEmpty().withMessage("Nom invalide"),
    body("email").optional().isEmail().withMessage("Email invalide"),
    body("phone").optional().isString().trim(),
    body("profilePicture").optional().isString().isLength({ max: 2048 })
  ],
  updateProfile
);

router.put(
  "/me/password",
  [
    body("currentPassword").isString().notEmpty().withMessage("Mot de passe actuel obligatoire"),
    body("newPassword")
      .isString()
      .isLength({ min: 8 })
      .withMessage("Le nouveau mot de passe doit contenir au moins 8 caractères")
  ],
  changePassword
);

router.delete(
  "/me",
  [body("password").isString().notEmpty().withMessage("Mot de passe obligatoire")],
  deleteAccount
);

module.exports = router;