const { validationResult } = require("express-validator");
const {
  getUserProfile,
  updateUserProfile,
  changeUserPassword,
  deleteUserAccount
} = require("../services/userService");

const sendError = (res, error) => {
  if (error.code === 11000) {
    return res
      .status(409)
      .json({ success: false, message: "Cet email est déjà utilisé" });
  }
  console.error("Erreur utilisateur :", error.message);
  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode ? error.message : "Erreur interne du serveur"
  });
};

// Retourne true si les données sont valides, sinon répond 400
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

const getProfile = async (req, res) => {
  try {
    const user = await getUserProfile(req.user._id);
    return res.status(200).json({ success: true, user });
  } catch (error) {
    return sendError(res, error);
  }
};

const updateProfile = async (req, res) => {
  if (!isValid(req, res)) return;
  try {
    const user = await updateUserProfile(req.user._id, req.body);
    return res
      .status(200)
      .json({ success: true, message: "Profil modifié avec succès", user });
  } catch (error) {
    return sendError(res, error);
  }
};

const changePassword = async (req, res) => {
  if (!isValid(req, res)) return;
  try {
    await changeUserPassword(
      req.user._id,
      req.body.currentPassword,
      req.body.newPassword
    );
    return res
      .status(200)
      .json({ success: true, message: "Mot de passe modifié avec succès" });
  } catch (error) {
    return sendError(res, error);
  }
};

const deleteAccount = async (req, res) => {
  if (!isValid(req, res)) return;
  try {
    await deleteUserAccount(req.user._id, req.body.password);
    return res
      .status(200)
      .json({ success: true, message: "Compte supprimé avec succès" });
  } catch (error) {
    return sendError(res, error);
  }
};

module.exports = { getProfile, updateProfile, changePassword, deleteAccount };