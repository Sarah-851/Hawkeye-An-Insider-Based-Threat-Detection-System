const express = require("express");
const router = express.Router();
const agentAuth = require("../middleware/agentAuth");
const DownloadLog = require("../models/DownloadLog");

router.post("/download", async (req, res) => {
  try {
    const log = new DownloadLog(req.body);
    console.log(log)
    await log.save();
    res.status(201).json({ message: "Download log saved" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/download", async (req, res) => {
  try {
    const logs = await DownloadLog.find().sort({ createdAt: -1 });
    res.json(logs);
  } catch (err) {
    console.error("Fetch download logs error:", err);
    res.status(500).json({ message: "Failed to fetch download logs" });
  }
});

module.exports = router;
