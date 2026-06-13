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

module.exports = router;
