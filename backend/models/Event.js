const mongoose = require("mongoose");

const EventSchema = new mongoose.Schema({
  title: String,
  startTime: Date,
  endTime: Date,
  status: { type: String, enum: ["BUSY", "SWAPPABLE", "SWAP_PENDING"], default: "BUSY" },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
});

module.exports = mongoose.model("Event", EventSchema);
