require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET manquant dans .env");
    if (!process.env.MONGO_URI) throw new Error("MONGO_URI manquant dans .env");

    await connectDB();

    app.listen(PORT, () => {
      console.log(`Serveur CVPilot démarré sur le port ${PORT}`);
    });
  } catch (error) {
    console.error("Impossible de démarrer le serveur :", error.message);
    process.exit(1);
  }
};

startServer();