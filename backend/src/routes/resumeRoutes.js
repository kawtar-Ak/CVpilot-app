const express = require("express");
const { body, param } = require("express-validator");
const {
  create,
  list,
  getOne,
  update,
  remove
} = require("../controllers/resumeController");
const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

// Toutes les routes exigent un JWT valide
router.use(protect);

const idRule = param("id").isMongoId().withMessage("Identifiant de CV invalide");

router.post(
  "/",
  [
    body("title").trim().notEmpty().withMessage("Le titre est obligatoire"),
    body("personalInfo.fullName").trim().notEmpty().withMessage("Le nom complet est obligatoire"),
    body("personalInfo.photo").trim().notEmpty().withMessage("La photo de profil est obligatoire"),
    body("education").optional().isArray().withMessage("education doit être un tableau"),
    body("experiences").optional().isArray().withMessage("experiences doit être un tableau"),
    body("skills").optional().isArray().withMessage("skills doit être un tableau"),
    body("projects").optional().isArray().withMessage("projects doit être un tableau"),
    body("certifications").optional().isArray().withMessage("certifications doit être un tableau"),
    body("languages").optional().isArray().withMessage("languages doit être un tableau"),
    body("interests").optional().isArray().withMessage("interests doit être un tableau")
  ],
  create
);

router.get("/", list);

router.get("/:id", [idRule], getOne);

router.put(
  "/:id",
  [
    idRule,
    body("title").optional().trim().notEmpty().withMessage("Titre invalide"),
    body("template").optional().isString().trim().notEmpty().withMessage("Template invalide"),
    body("personalInfo").optional().isObject().withMessage("personalInfo doit être un objet")
  ],
  update
);

router.delete("/:id", [idRule], remove);

module.exports = router;
