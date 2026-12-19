const { listActiveTemplates } = require("../services/templateService");

const list = async (req, res) => {
  try {
    const templates = await listActiveTemplates();
    return res.status(200).json({ success: true, count: templates.length, templates });
  } catch (error) {
    console.error("Erreur templates :", error.message);
    return res.status(500).json({ success: false, message: "Erreur interne du serveur" });
  }
};

module.exports = { list };