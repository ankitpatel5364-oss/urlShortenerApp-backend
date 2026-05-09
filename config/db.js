const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect("mongodb://localhost:27017/shorturl");

    console.log("🟢 Mongo Connected");
  } catch (error) {
    console.log("❌ Mongo Error:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
