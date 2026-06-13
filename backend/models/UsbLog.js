const mongoose = require("mongoose");

const UsbFileSchema = new mongoose.Schema({
  fileName: String,
  fileType: String,
  fileSizeKB: Number,
  timestamp: String
});

const UsbLogSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      default: "USB_TRANSFER"
    },

    employeeId: {
      type: String,
      required: true
    },

    usb: {
      driveLetter: String,
      insertedAt: String,
      removedAt: String
    },

    summary: {
      fileCount: Number,
      totalSizeKB: Number
    },

    files: [UsbFileSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model("UsbLog", UsbLogSchema);
