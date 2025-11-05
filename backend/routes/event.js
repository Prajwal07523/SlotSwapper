const router = require("express").Router();
const Event = require("../models/Event");
const auth = require("../middleware/auth");

// Create Event
router.post("/", auth, async (req, res) => {
  const { title, startTime, endTime } = req.body;
  const event = await Event.create({
    title,
    startTime,
    endTime,
    userId: req.userId,
  });
  res.json(event);
});

// Get Logged-in User's Events
router.get("/", auth, async (req, res) => {
  const events = await Event.find({ userId: req.userId });
  res.json(events);
});

// Update Event Status (e.g., BUSY → SWAPPABLE)
router.patch("/:id/status", auth, async (req, res) => {
  const { status } = req.body;
  const event = await Event.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    { status },
    { new: true }
  );
  res.json(event);
});

// Delete Event
router.delete("/:id", auth, async (req, res) => {
  await Event.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  res.json({ message: "Deleted" });
});

module.exports = router;
