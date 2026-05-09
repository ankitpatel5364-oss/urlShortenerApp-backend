const mongoose = require("mongoose");

const locationSchema = new mongoose.Schema({
  continent: String,
  city: String,
  state: String,
  country: String,
  url_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Url",
  },
  count: {
    type: Number,
    default: 1,
  },
});

const Location =
  mongoose.models.Location || mongoose.model("Location", locationSchema);

module.exports = Location;