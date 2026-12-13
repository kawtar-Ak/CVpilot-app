const getHealth = (req, res) => {
  res.status(200).json({ success: true, message: "CVPilot API is running" });
};

const logout = (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Déconnexion réussie : supprimez le token côté client"
  });
};

module.exports = { getHealth };