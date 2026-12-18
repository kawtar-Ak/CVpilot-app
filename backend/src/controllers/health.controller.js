const getHealth = (req, res) => {
  res.status(200).json({ success: true, message: "CVPilot API is running" });
};



module.exports = { getHealth };