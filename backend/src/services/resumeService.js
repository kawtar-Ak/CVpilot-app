const Resume = require("../models/Resume");

const CREATE_FIELDS = [
  "title", "template", "personalInfo", "education", "experiences",
  "skills", "projects", "certifications", "languages", "interests"
];
const PERSONAL_FIELDS = [
  "fullName", "photo", "email", "phone", "address",
  "linkedin", "github", "website", "summary"
];

// Ne garde que les champs autorisés (jamais "user" venant du body)
const pick = (data, fields) =>
  fields.reduce((acc, key) => {
    if (data[key] !== undefined) acc[key] = data[key];
    return acc;
  }, {});

const notFound = () => {
  const error = new Error("CV introuvable");
  error.statusCode = 404;
  return error;
};

const createResume = async (userId, data) => {
  return Resume.create({ ...pick(data, CREATE_FIELDS), user: userId });
};

const getMyResumes = async (userId) => {
  return Resume.find({ user: userId })
    .select("title template personalInfo.fullName personalInfo.photo createdAt updatedAt")
    .sort({ updatedAt: -1 });
};

// Le filtre { _id, user } garantit qu'on ne lit que ses propres CV
const getResumeById = async (userId, resumeId) => {
  const resume = await Resume.findOne({ _id: resumeId, user: userId });
  if (!resume) throw notFound();
  return resume;
};

const updateResume = async (userId, resumeId, data) => {
  const resume = await getResumeById(userId, resumeId);

  if (data.title !== undefined) resume.title = data.title;
  if (data.template !== undefined) resume.template = data.template;

  // Fusion champ par champ : on ne perd pas la photo si elle n'est pas renvoyée
  if (data.personalInfo) {
    PERSONAL_FIELDS.forEach((key) => {
      if (data.personalInfo[key] !== undefined) {
        resume.set(`personalInfo.${key}`, data.personalInfo[key]);
      }
    });
  }

  await resume.save();
  return resume;
};

const deleteResume = async (userId, resumeId) => {
  const resume = await Resume.findOneAndDelete({ _id: resumeId, user: userId });
  if (!resume) throw notFound();
};

module.exports = {
  createResume,
  getMyResumes,
  getResumeById,
  updateResume,
  deleteResume
};