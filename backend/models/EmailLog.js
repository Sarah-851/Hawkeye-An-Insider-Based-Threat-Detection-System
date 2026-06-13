const mongoose = require("mongoose");

const EmailLogSchema = new mongoose.Schema({
  sender: String,
  receiver: String,
  subject: String,
  timestamp: Date,

  risk_level: {
    type: String,
    enum: ["LOW", "MEDIUM", "HIGH"]
  },

  riskScore: Number,

  intentCategory: String,        // ✅ ADD
  matchedKeywords: [String],     // ✅ ADD
  keywordsChecked: Number,       // ✅ ADD
  analysisSource: String,        // ✅ ADD

  body: String,                  // ✅ ADD (raw email)
  channel: String,
  direction: String,

  createdAt: {
    type: Date,
    default: Date.now
  }
}, { strict: false }); // 🔥 IMPORTANT

module.exports = mongoose.model("EmailLog", EmailLogSchema);