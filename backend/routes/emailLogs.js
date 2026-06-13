const express = require("express");
const router = express.Router();
const agentAuth = require("../middleware/agentAuth");
const { sendToKafka } = require("../kafka/producer");

router.post("/email", agentAuth, async (req, res) => {
  try {
    const log = {
      ...req.body,
      eventType: "EMAIL_SEND",
      receivedAt: new Date().toISOString(),
    };

    console.log("📧 Email log received:", log);

    // 🔥 Push to Kafka
    await sendToKafka(log);

    res.status(200).json({
      message: "Email log received and sent to Kafka",
    });
  } catch (error) {
    console.error("❌ Kafka error:", error);

    res.status(500).json({
      message: "Failed to send log to Kafka",
    });
  }
});

module.exports = router;
