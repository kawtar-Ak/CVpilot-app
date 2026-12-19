//ce dossier script est utilisé pour remplir la base de données avec des modèles de CV prédéfinis. Il est exécuté une seule fois lors du déploiement initial de l'application ou lorsque vous souhaitez réinitialiser les modèles de CV.
// aussi ce dossier est creer dans l'eape de templates
require("dotenv").config();
const mongoose = require("mongoose");
const Template = require("../src/models/Template");

const templates = [
  { name: "ATS simple", slug: "ats-simple", htmlPath: "templates/ats-simple.hbs", atsSafe: true },
  { name: "Classique", slug: "classic", htmlPath: "templates/classic.hbs", atsSafe: false },
  { name: "Moderne", slug: "modern", htmlPath: "templates/modern.hbs", atsSafe: false }
];

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  for (const t of templates) {
    await Template.updateOne({ slug: t.slug }, { $set: { ...t, active: true } }, { upsert: true });
    console.log("Template prêt :", t.slug);
  }
  await mongoose.disconnect();
};

run().catch((e) => {
  console.error(e.message);
  process.exit(1);
});