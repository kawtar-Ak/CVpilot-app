const { validationResult } = require("express-validator");
const service = require("../services/resumeService");

const sendError = (res, error) => {
  // Erreurs de validation Mongoose (photo manquante, dates incohérentes, enum...)
  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Données invalides",
      errors: Object.values(error.errors).map((e) => ({
        path: e.path,
        msg: e.message
      }))
    });
  }
  // Type incorrect (date invalide, ID mal formé...)
  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: `Valeur invalide pour "${error.path}"`
    });
  }
  console.error("Erreur CV :", error.message);
  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode ? error.message : "Erreur interne du serveur"
  });
};

const isValid = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: "Données invalides",
      errors: errors.array()
    });
    return false;
  }
  return true;
};

const create = async (req, res) => {
  if (!isValid(req, res)) return;
  try {
    const resume = await service.createResume(req.user._id, req.body);
    return res.status(201).json({ success: true, message: "CV créé avec succès", resume });
  } catch (error) {
    return sendError(res, error);
  }
};

const list = async (req, res) => {
  try {
    const resumes = await service.getMyResumes(req.user._id);
    return res.status(200).json({ success: true, count: resumes.length, resumes });
  } catch (error) {
    return sendError(res, error);
  }
};

const getOne = async (req, res) => {
  if (!isValid(req, res)) return;
  try {
    const resume = await service.getResumeById(req.user._id, req.params.id);
    return res.status(200).json({ success: true, resume });
  } catch (error) {
    return sendError(res, error);
  }
};

const update = async (req, res) => {
  if (!isValid(req, res)) return;
  try {
    const resume = await service.updateResume(req.user._id, req.params.id, req.body);
    return res.status(200).json({ success: true, message: "CV modifié avec succès", resume });
  } catch (error) {
    return sendError(res, error);
  }
};

const remove = async (req, res) => {
  if (!isValid(req, res)) return;
  try {
    await service.deleteResume(req.user._id, req.params.id);
    return res.status(200).json({ success: true, message: "CV supprimé avec succès" });
  } catch (error) {
    return sendError(res, error);
  }
};

const duplicate = async (req, res) => {
  if (!isValid(req, res)) return;
  try {
    const resume = await service.duplicateResume(req.user._id, req.params.id);
    return res.status(201).json({ success: true, message: "CV dupliqué avec succès", resume });
  } catch (error) {
    return sendError(res, error);
  }
};

const addSectionItem = async (req, res) => {
  if (!isValid(req, res)) return;
  try {
    const { item, resume } = await service.addItem(
      req.user._id, req.params.id, req.params.section, req.body
    );
    return res.status(201).json({ success: true, message: "Élément ajouté", item, resume });
  } catch (error) {
    return sendError(res, error);
  }
};

const updateSectionItem = async (req, res) => {
  if (!isValid(req, res)) return;
  try {
    const { item, resume } = await service.updateItem(
      req.user._id, req.params.id, req.params.section, req.params.itemId, req.body
    );
    return res.status(200).json({ success: true, message: "Élément modifié", item, resume });
  } catch (error) {
    return sendError(res, error);
  }
};

const removeSectionItem = async (req, res) => {
  if (!isValid(req, res)) return;
  try {
    const resume = await service.deleteItem(
      req.user._id, req.params.id, req.params.section, req.params.itemId
    );
    return res.status(200).json({ success: true, message: "Élément supprimé", resume });
  } catch (error) {
    return sendError(res, error);
  }
};

module.exports = {
  create,
  list,
  getOne,
  update,
  remove,
  duplicate,
  addSectionItem,
  updateSectionItem,
  removeSectionItem
};