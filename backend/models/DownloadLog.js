const mongoose = require("mongoose");

const DownloadLogSchema = new mongoose.Schema({
  filename: String,
  extension: String,
  url: String,
  referrer: String,
  fileSize: Number,
  danger: String,
  browser: String,
  isSuspicious: Boolean,
  timestamp: Date
}, { timestamps: true });

module.exports = mongoose.model("DownloadLog", DownloadLogSchema);
