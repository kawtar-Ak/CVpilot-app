const express = require("express");

const healthRoutes = require("./routes/health.routes");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const resumeRoutes = require("./routes/resumeRoutes");

const app = express();

app.use(express.json({ limit: "100kb" }));

app.use("/api", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/resumes", resumeRoutes);

// Route introuvable
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route introuvable" });
});

// Erreurs Express (ex. JSON invalide)
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "JSON invalide" });
  }
  console.error("Erreur Express :", err.message);
  res.status(500).json({ success: false, message: "Erreur du serveur" });
});

module.exports = app;