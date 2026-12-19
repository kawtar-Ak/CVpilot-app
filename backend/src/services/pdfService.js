const fs = require("fs/promises");
const path = require("path");
const Handlebars = require("handlebars");
const puppeteer = require("puppeteer");
const Template = require("../models/Template");

const ROOT = path.join(__dirname, "..", "..");
const TEMPLATES_DIR = path.join(ROOT, "templates");
const PHOTO_DIR = path.join(ROOT, "uploads", "photos");

const MIME = { ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };

const httpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const fmt = new Intl.DateTimeFormat("fr-FR", { month: "short", year: "numeric" });
const formatDate = (d) => (d ? fmt.format(new Date(d)) : "");

const period = (start, end, current) => {
  const from = formatDate(start);
  const to = current ? "Présent" : formatDate(end);
  return [from, to].filter(Boolean).join(" – ");
};

// Une ligne de description = une puce
const toLines = (text) =>
  (text || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

// Seules les photos envoyées via /api/uploads/photo sont intégrées au PDF
// (on ne télécharge jamais une URL externe depuis le serveur)
const loadPhoto = async (photo) => {
  if (!photo || !photo.startsWith("/uploads/photos/")) return null;
  const file = path.join(PHOTO_DIR, path.basename(photo));
  try {
    const data = await fs.readFile(file);
    const mime = MIME[path.extname(file).toLowerCase()];
    return mime ? `data:${mime};base64,${data.toString("base64")}` : null;
  } catch {
    return null;
  }
};

const buildViewModel = async (resume, withPhoto) => {
  const r = resume.toObject();
  const p = r.personalInfo || {};

  return {
    fullName: p.fullName,
    jobTitle: p.jobTitle,
    summary: p.summary,
    photo: withPhoto ? await loadPhoto(p.photo) : null,
    contacts: [p.email, p.phone, p.address, p.linkedin, p.github, p.website].filter(Boolean),
    experiences: (r.experiences || []).map((e) => ({
      position: e.position,
      company: e.company,
      location: e.location,
      period: period(e.startDate, e.endDate, e.current),
      lines: toLines(e.description)
    })),
    education: (r.education || []).map((e) => ({
      degree: e.degree,
      fieldOfStudy: e.fieldOfStudy,
      school: e.school,
      period: period(e.startDate, e.endDate, false),
      lines: toLines(e.description)
    })),
    technicalSkills: (r.skills || []).filter((s) => s.type === "TECHNICAL").map((s) => s.name),
    softSkills: (r.skills || []).filter((s) => s.type === "SOFT").map((s) => s.name),
    projects: (r.projects || []).map((pr) => ({
      name: pr.name,
      technologies: (pr.technologies || []).join(", "),
      lines: toLines(pr.description)
    })),
    certifications: (r.certifications || []).map((c) => ({
      name: c.name,
      issuer: c.issuer,
      date: formatDate(c.issueDate)
    })),
    languages: (r.languages || []).map((l) => ({ name: l.name, level: l.level })),
    interests: (r.interests || []).map((i) => i.name)
  };
};

// Le slug est cherché dans la base : il n'est jamais utilisé directement comme chemin
const findTemplate = async (slug) => {
  const template = await Template.findOne({ slug: String(slug).toLowerCase(), active: true });
  if (!template) throw httpError("Template introuvable ou inactif", 400);
  return template;
};

const renderHtml = async (template, viewModel) => {
  const file = path.resolve(ROOT, template.htmlPath);
  if (!file.startsWith(TEMPLATES_DIR + path.sep)) {
    throw httpError("Chemin de template invalide", 500);
  }
  const source = await fs.readFile(file, "utf8");
  return Handlebars.compile(source)(viewModel); // le texte est échappé automatiquement
};

const htmlToPdf = async (html) => {
  const browser = await puppeteer.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.setJavaScriptEnabled(false);

    // Aucune requête réseau : seules les images intégrées (data:) sont acceptées
    await page.setRequestInterception(true);
    page.on("request", (req) =>
      req.url().startsWith("data:") || req.url() === "about:blank" ? req.continue() : req.abort()
    );

    await page.setContent(html, { waitUntil: "load", timeout: 15000 });
    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true
    });
    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
};

// withPhoto : true / false, ou undefined -> photo par défaut sauf pour les templates ATS
const generateResumePdf = async (resume, slug, withPhoto) => {
  const template = await findTemplate(slug);
  const showPhoto = withPhoto === undefined ? !template.atsSafe : withPhoto;
  const viewModel = await buildViewModel(resume, showPhoto);
  const html = await renderHtml(template, viewModel);
  return htmlToPdf(html);
};

module.exports = { generateResumePdf };
