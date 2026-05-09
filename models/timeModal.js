    const mongoose = require("mongoose");

    const timeModalSchema = new mongoose.Schema({
      url_id: {
        type: mongoose.Schema.Types.ObjectId, // ✅ सही type
        ref: "Url", // optional (relation)
      },
      createdAt: {
        type: Date,
        default: Date.now,
      },
    });

    const timeModal =
      mongoose.models.timeModal || mongoose.model("timeModal", timeModalSchema);

    module.exports = timeModal;
