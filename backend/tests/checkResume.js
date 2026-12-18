const mongoose = require("mongoose");
const Resume = require("../src/models/Resume");

const userId = new mongoose.Types.ObjectId();

// Test 1 : sans photo -> doit échouer
const noPhoto = new Resume({
  user: userId,
  title: "CV Test",
  personalInfo: { fullName: "Karam Test" }
});
console.log("Sans photo :", Object.keys(noPhoto.validateSync().errors));

// Test 2 : date de fin avant la date de début -> doit échouer
const badDates = new Resume({
  user: userId,
  title: "CV Test",
  personalInfo: { fullName: "Karam Test", photo: "https://exemple.com/p.jpg" },
  education: [
    { school: "ENSA", degree: "Licence", startDate: "2022-09-01", endDate: "2021-06-01" }
  ]
});
console.log("Dates incohérentes :", Object.keys(badDates.validateSync().errors));

// Test 3 : CV valide, sans centres d'intérêt -> doit réussir
const valid = new Resume({
  user: userId,
  title: "CV Test",
  personalInfo: { fullName: "Karam Test", photo: "https://exemple.com/p.jpg" },
  languages: [{ name: "Français", level: "C1" }]
});
console.log("CV valide, erreurs :", valid.validateSync());