const { body, param } = require("express-validator");

// Photo : URL http(s) ou image envoyée via /api/uploads/photo
const isValidPhoto = (value) =>
  typeof value === "string" &&
  (/^https?:\/\/\S+$/i.test(value) || /^\/uploads\/photos\/[\w.-]+$/.test(value));

const photoMessage = "Photo invalide : URL http(s) ou image envoyée via l'upload";

const SECTIONS = [
  "education", "experiences", "skills", "projects",
  "certifications", "languages", "interests"
];

// Champs obligatoires pour AJOUTER un élément
const REQUIRED = {
  education: ["school", "degree", "startDate"],
  experiences: ["company", "position", "startDate"],
  skills: ["name"],
  projects: ["name"],
  certifications: ["name"],
  languages: ["name"],
  interests: ["name"]
};

// Champs modifiables pour chaque section
const ALLOWED = {
  education: ["school", "degree", "fieldOfStudy", "startDate", "endDate", "description"],
  experiences: ["company", "position", "location", "startDate", "endDate", "current", "description"],
  skills: ["name", "type"],
  projects: ["name", "description", "technologies", "url"],
  certifications: ["name", "issuer", "issueDate"],
  languages: ["name", "level"],
  interests: ["name"]
};

const idRule = param("id").isMongoId().withMessage("Identifiant de CV invalide");

const itemIdRule = param("itemId")
  .isMongoId()
  .withMessage("Identifiant d'élément invalide");

const sectionRule = param("section")
  .isIn(SECTIONS)
  .withMessage(`Section invalide. Valeurs possibles : ${SECTIONS.join(", ")}`);

const createResumeRules = [
  body("title").trim().notEmpty().withMessage("Le titre est obligatoire"),
  body("personalInfo.fullName").trim().notEmpty().withMessage("Le nom complet est obligatoire"),
  body("personalInfo.photo")
    .trim()
    .notEmpty()
    .withMessage("La photo de profil est obligatoire")
    .bail()
    .custom(isValidPhoto)
    .withMessage(photoMessage),
  ...SECTIONS.map((s) =>
    body(s).optional().isArray().withMessage(`${s} doit être un tableau`)
  )
];

const updateResumeRules = [
  body("title").optional().trim().notEmpty().withMessage("Titre invalide"),
  body("template").optional().isString().trim().notEmpty().withMessage("Template invalide"),
  body("personalInfo").optional().isObject().withMessage("personalInfo doit être un objet"),
  body("personalInfo.photo")
    .optional()
    .trim()
    .custom(isValidPhoto)
    .withMessage(photoMessage)
];

// isCreate = true : ajout (champs obligatoires) ; false : modification
const itemBodyRules = (isCreate) => [
  body().custom((value, { req }) => {
    const section = req.params.section;
    if (!REQUIRED[section]) return true; // section invalide : déjà signalée par sectionRule

    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw new Error("Le corps de la requête doit être un objet JSON");
    }

    if (isCreate) {
      const missing = REQUIRED[section].filter(
        (f) => value[f] === undefined || String(value[f]).trim() === ""
      );
      if (missing.length) {
        throw new Error(`Champs obligatoires manquants : ${missing.join(", ")}`);
      }
    } else if (!Object.keys(value).some((k) => ALLOWED[section].includes(k))) {
      throw new Error("Aucun champ modifiable fourni");
    }
    return true;
  }),
  body(["startDate", "endDate", "issueDate"])
    .optional({ nullable: true })
    .isISO8601()
    .withMessage("Date invalide (format AAAA-MM-JJ)")
];

module.exports = {
  SECTIONS,
  ALLOWED,
  idRule,
  itemIdRule,
  sectionRule,
  createResumeRules,
  updateResumeRules,
  itemBodyRules
};