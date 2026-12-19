const express = require("express");
const c = require("../controllers/resumeController");
const { protect } = require("../middlewares/authMiddleware");
const {
  idRule,
  itemIdRule,
  sectionRule,
  createResumeRules,
  updateResumeRules,
  itemBodyRules
} = require("../validators/resumeValidator");

const router = express.Router();

// Toutes les routes exigent un JWT valide
router.use(protect);

// CV
router.post("/", createResumeRules, c.create);
router.get("/", c.list);
router.get("/:id", [idRule], c.getOne);
router.put("/:id", [idRule, ...updateResumeRules], c.update);
router.delete("/:id", [idRule], c.remove);

// Duplication : doit être AVANT /:id/:section, sinon "duplicate" serait pris pour une section
router.post("/:id/duplicate", [idRule], c.duplicate);

// Sections : education, experiences, skills, projects, certifications, languages, interests
router.post("/:id/:section", [idRule, sectionRule, ...itemBodyRules(true)], c.addSectionItem);
router.put(
  "/:id/:section/:itemId",
  [idRule, sectionRule, itemIdRule, ...itemBodyRules(false)],
  c.updateSectionItem
);
router.delete(
  "/:id/:section/:itemId",
  [idRule, sectionRule, itemIdRule],
  c.removeSectionItem
);

module.exports = router;