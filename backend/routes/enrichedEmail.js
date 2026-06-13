const express = require("express");
const router = express.Router();
const EmailLog = require("../models/EmailLog");

router.post("/email", async (req, res) => {
  try {
    const enrichedLog = new EmailLog(req.body);
    
    await enrichedLog.save();

    console.log(req.body);
    console.log("✅ Enriched email stored:", enrichedLog._id);

    res.status(201).json({
      message: "Enriched email log stored successfully",
    });

  } catch (error) {
    console.error("❌ Failed to store enriched email:", error);
    res.status(500).json({ message: "DB storage failed" });
  }
});

router.get("/email", async (req, res) => {
  try {
    const logs = await EmailLog
      .find()
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json(logs);
  } catch (error) {
    console.error("❌ Failed to fetch enriched emails:", error);
    res.status(500).json({ message: "Fetch failed" });
  }
});


module.exports = router;
