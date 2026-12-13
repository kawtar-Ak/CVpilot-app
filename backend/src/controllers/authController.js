const { validationResult } = require("express-validator");
const { registerUser, loginUser } = require("../services/authService");

const handleError = (res, error, defaultMessage) => {
  if (error.code === 11000) {
    return res
      .status(409)
      .json({ success: false, message: "Cet email est déjà utilisé" });
  }
  console.error(defaultMessage, error.message);
  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode ? error.message : defaultMessage
  });
};

const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Données invalides",
      errors: errors.array()
    });
  }

  try {
    const result = await registerUser(req.body);
    return res.status(201).json({
      success: true,
      message: "Compte créé avec succès",
      user: result.user,
      token: result.token
    });
  } catch (error) {
    return handleError(res, error, "Erreur lors de l'inscription");
  }
};

const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Données invalides",
      errors: errors.array()
    });
  }

  try {
    const result = await loginUser(req.body.email, req.body.password);
    return res.status(200).json({
      success: true,
      message: "Connexion réussie",
      user: result.user,
      token: result.token
    });
  } catch (error) {
    return handleError(res, error, "Erreur lors de la connexion");
  }
};

const logout = (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Déconnexion réussie : supprimez le token côté client"
  });
};

module.exports = { register, login, logout };