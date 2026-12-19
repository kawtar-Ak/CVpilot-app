const mongoose = require("mongoose");

// Vérifie que la date de fin n'est pas avant la date de début
const endAfterStart = function (value) {
  return !value || !this.startDate || value >= this.startDate;
};

const dateError = "La date de fin doit être après la date de début";

// ---------- Sous-schémas (sections du CV) ----------

const educationSchema = new mongoose.Schema({
  school: { type: String, required: true, trim: true, maxlength: 150 },
  degree: { type: String, required: true, trim: true, maxlength: 150 },
  fieldOfStudy: { type: String, trim: true, maxlength: 150, default: "" },
  startDate: { type: Date, required: true },
  endDate: {
    type: Date,
    validate: { validator: endAfterStart, message: dateError }
  },
  description: { type: String, trim: true, maxlength: 1000, default: "" }
});

const experienceSchema = new mongoose.Schema({
  company: { type: String, required: true, trim: true, maxlength: 150 },
  position: { type: String, required: true, trim: true, maxlength: 150 },
  location: { type: String, trim: true, maxlength: 150, default: "" },
  startDate: { type: Date, required: true },
  endDate: {
    type: Date,
    validate: { validator: endAfterStart, message: dateError }
  },
  current: { type: Boolean, default: false },
  description: { type: String, trim: true, maxlength: 2000, default: "" }
});

const skillSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  type: {
    type: String,
    enum: ["TECHNICAL", "SOFT"],
    default: "TECHNICAL"
  }
});

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 150 },
  description: { type: String, trim: true, maxlength: 2000, default: "" },
  technologies: [{ type: String, trim: true, maxlength: 80 }],
  url: { type: String, trim: true, maxlength: 2048, default: "" }
});

const certificationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 150 },
  issuer: { type: String, trim: true, maxlength: 150, default: "" },
  issueDate: { type: Date }
});

const languageSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  level: {
    type: String,
    enum: ["A1", "A2", "B1", "B2", "C1", "C2"],
    default: "B1"
  }
});

// Section optionnelle
const interestSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 }
});

// ---------- Schéma principal ----------

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    template: { type: String, trim: true, default: "classic" },

    personalInfo: {
      fullName: { type: String, required: true, trim: true, maxlength: 150 },
            //jobTitle est ajouter dans l'etape de creation de emplates et pdf
      jobTitle: { type: String, trim: true, maxlength: 150, default: "" },
      photo: {
        type: String,
        required: [true, "La photo de profil est obligatoire"],
        trim: true,
        maxlength: 2048
      },
      email: { type: String, trim: true, lowercase: true, maxlength: 254, default: "" },
      phone: { type: String, trim: true, maxlength: 30, default: "" },
      address: { type: String, trim: true, maxlength: 200, default: "" },
      linkedin: { type: String, trim: true, maxlength: 2048, default: "" },
      github: { type: String, trim: true, maxlength: 2048, default: "" },
      website: { type: String, trim: true, maxlength: 2048, default: "" },
      summary: { type: String, trim: true, maxlength: 2000, default: "" }
    },

    education: [educationSchema],
    experiences: [experienceSchema],
    skills: [skillSchema],
    projects: [projectSchema],
    certifications: [certificationSchema],
    languages: [languageSchema],
    interests: [interestSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resume", resumeSchema);