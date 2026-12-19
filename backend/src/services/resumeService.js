const Resume = require("../models/Resume");
const Template = require("../models/Template");
const { SECTIONS, ALLOWED } = require("../validators/resumeValidator");

const CREATE_FIELDS = ["title", "template", "personalInfo", ...SECTIONS];
const PERSONAL_FIELDS = [
  "fullName", "jobTitle", "photo", "email", "phone", "address",
  "linkedin", "github", "website", "summary"
];

// Ne garde que les champs autorisés (jamais "user" venant du body)
const pick = (data, fields) =>
  fields.reduce((acc, key) => {
    if (data[key] !== undefined) acc[key] = data[key];
    return acc;
  }, {});

const httpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const checkSection = (section) => {
  if (!SECTIONS.includes(section)) throw httpError("Section invalide", 400);
};

// Le template doit exister et être actif
const assertTemplate = async (slug) => {
  if (typeof slug !== "string") throw httpError("Template invalide", 400);
  const found = await Template.findOne({ slug: slug.trim().toLowerCase(), active: true });
  if (!found) throw httpError("Template introuvable ou inactif", 400);
  return found.slug;
};

// ---------- CV ----------

const createResume = async (userId, data) => {
  const fields = pick(data, CREATE_FIELDS);
  if (fields.template !== undefined) fields.template = await assertTemplate(fields.template);
  return Resume.create({ ...fields, user: userId });
};

const getMyResumes = async (userId) =>
  Resume.find({ user: userId })
    .select("title template personalInfo.fullName personalInfo.photo createdAt updatedAt")
    .sort({ updatedAt: -1 });

// Le filtre { _id, user } garantit qu'on ne lit que ses propres CV
const getResumeById = async (userId, resumeId) => {
  const resume = await Resume.findOne({ _id: resumeId, user: userId });
  if (!resume) throw httpError("CV introuvable", 404);
  return resume;
};

const updateResume = async (userId, resumeId, data) => {
  const resume = await getResumeById(userId, resumeId);

  if (data.title !== undefined) resume.title = data.title;
  if (data.template !== undefined) resume.template = await assertTemplate(data.template);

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
  if (!resume) throw httpError("CV introuvable", 404);
};

// ---------- Sections (une seule logique pour les 7 sections) ----------

const addItem = async (userId, resumeId, section, data) => {
  checkSection(section);
  const resume = await getResumeById(userId, resumeId);

  resume[section].push(pick(data, ALLOWED[section]));
  await resume.save();

  const item = resume[section][resume[section].length - 1];
  return { item, resume };
};

const updateItem = async (userId, resumeId, section, itemId, data) => {
  checkSection(section);
  const resume = await getResumeById(userId, resumeId);

  const item = resume[section].id(itemId);
  if (!item) throw httpError("Élément introuvable", 404);

  item.set(pick(data, ALLOWED[section]));
  await resume.save();
  return { item, resume };
};

const deleteItem = async (userId, resumeId, section, itemId) => {
  checkSection(section);
  const resume = await getResumeById(userId, resumeId);

  if (!resume[section].id(itemId)) throw httpError("Élément introuvable", 404);

  resume[section].pull(itemId);
  await resume.save();
  return resume;
};

// ---------- Duplication ----------

const duplicateResume = async (userId, resumeId) => {
  const original = await getResumeById(userId, resumeId);
  const data = original.toObject();

  const copy = {
    user: userId,
    title: `${original.title.slice(0, 110)} (copie)`,
    template: data.template,
    personalInfo: data.personalInfo
  };
  SECTIONS.forEach((section) => {
    copy[section] = (data[section] || []).map(({ _id, ...rest }) => rest);
  });

  return Resume.create(copy);
};

module.exports = {
  createResume,
  getMyResumes,
  getResumeById,
  updateResume,
  deleteResume,
  addItem,
  updateItem,
  deleteItem,
  duplicateResume
};