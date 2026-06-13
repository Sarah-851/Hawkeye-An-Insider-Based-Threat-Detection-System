const express = require("express");
const router = express.Router();
const UsbLog = require("../models/UsbLog");
const verifyToken = require("../middleware/verifyToken");

// POST: Store USB metadata
router.post("/usb",  async (req, res) => {
  try {
    const usbLog = new UsbLog(req.body);
    await usbLog.save();

    res.status(201).json({
      message: "USB log stored successfully"
    });
  } catch (err) {
    console.error("USB log error:", err);
    res.status(500).json({
      message: "Failed to store USB log"
    });
  }
});

// GET: Fetch all USB logs
router.get("/usb", async (req, res) => {
  try {
    const logs = await UsbLog.find().sort({ createdAt: -1 });
    res.json(logs);
  } catch (err) {
    console.error("Fetch USB logs error:", err);
    res.status(500).json({ message: "Failed to fetch logs" });
  }
});

module.exports = router;