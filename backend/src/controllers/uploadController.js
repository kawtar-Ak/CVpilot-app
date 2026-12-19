
const fs = require("fs/promises");

// Vérifie les premiers octets : un fichier renommé en .jpg mais qui n'est pas une image est refusé
const isRealImage = (buf) => {
  const jpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const png = buf
    .subarray(0, 8)
    .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const webp =
    buf.subarray(0, 4).toString() === "RIFF" &&
    buf.subarray(8, 12).toString() === "WEBP";
  return jpeg || png || webp;
};

const uploadPhoto = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Aucune image reçue : envoyez un fichier dans le champ « photo »"
    });
  }

  try {
    const buffer = await fs.readFile(req.file.path);

    if (!isRealImage(buffer)) {
      await fs.unlink(req.file.path);
      return res
        .status(400)
        .json({ success: false, message: "Le fichier n'est pas une image valide" });
    }

    const photo = `/uploads/photos/${req.file.filename}`;

    return res.status(201).json({
      success: true,
      message: "Photo envoyée avec succès",
      photo, // à mettre dans personalInfo.photo
      url: `${req.protocol}://${req.get("host")}${photo}`
    });
  } catch (error) {
    console.error("Erreur upload :", error.message);
    return res.status(500).json({ success: false, message: "Erreur lors de l'envoi" });
  }
};

module.exports = { uploadPhoto };