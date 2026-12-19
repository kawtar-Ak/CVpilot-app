const Template = require("../models/Template");

const listActiveTemplates = async () =>
  Template.find({ active: true }).select("name slug atsSafe").sort({ name: 1 });

module.exports = { listActiveTemplates };