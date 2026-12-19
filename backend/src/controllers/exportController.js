const { validationResult } = require("express-validator");
const { getResumeById } = require("../services/resumeService");
const { generateResumePdf } = require("../services/pdfService");

const exportPdf = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Données invalides",
      errors: errors.array()
    });
  }

  try {
    const resume = await getResumeById(req.user._id, req.params.id);

    const slug = req.query.template || resume.template;
    const withPhoto =
      req.query.photo === undefined ? undefined : req.query.photo === "true";

    const pdf = await generateResumePdf(resume, slug, withPhoto);

    // Nom de fichier nettoyé : lettres, chiffres, tirets
    const safeName =
      (resume.personalInfo.fullName || "cv")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "cv";

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="CV-${safeName}.pdf"`,
      "Content-Length": pdf.length
    });
    return res.status(200).send(pdf);
  } catch (error) {
    console.error("Erreur export PDF :", error.message);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : "Erreur lors de la génération du PDF"
    });
  }
};

module.exports = { exportPdf };