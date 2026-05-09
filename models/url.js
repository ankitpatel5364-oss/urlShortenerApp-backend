const mongoose = require("mongoose");

const urlSchema = new mongoose.Schema({
  url: String,
  shortCode: String,
});

module.exports = mongoose.model("Url", urlSchema);