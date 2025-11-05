const router = require("express").Router();
const auth = require("../middleware/auth");
const Event = require("../models/Event");
const SwapRequest = require("../models/SwapRequest");

// 1) GET all swappable slots except mine
router.get("/swappable-slots", auth, async (req, res) => {
  const slots = await Event.find({
    status: "SWAPPABLE",
    userId: { $ne: req.userId }
  });
  res.json(slots);
});

// 2) Create Swap Request
router.post("/swap-request", auth, async (req, res) => {
  const { mySlotId, theirSlotId } = req.body;

  const mySlot = await Event.findOne({ _id: mySlotId, userId: req.userId });
  const theirSlot = await Event.findOne({ _id: theirSlotId });

  if (!mySlot || !theirSlot)
    return res.status(400).json("Slot not found");

  if (mySlot.status !== "SWAPPABLE" || theirSlot.status !== "SWAPPABLE")
    return res.status(400).json("One or both slots are not swappable");

  const swap = await SwapRequest.create({
    mySlotId,
    theirSlotId,
    requesterId: req.userId,
    receiverId: theirSlot.userId,
  });

  await Event.updateMany(
    { _id: { $in: [mySlotId, theirSlotId] } },
    { status: "SWAP_PENDING" }
  );

  res.json(swap);
});

// 3) Respond to Swap Request (Accept/Reject)
router.post("/swap-response/:id", auth, async (req, res) => {
  const { accept } = req.body;
  const requestId = req.params.id;

  const request = await SwapRequest.findOne({ _id: requestId });

  if (!request) return res.status(404).json("Swap request not found");
  if (request.receiverId.toString() !== req.userId)
    return res.status(403).json("Not authorized");

  const mySlot = await Event.findById(request.theirSlotId);
  const otherSlot = await Event.findById(request.mySlotId);

  if (accept === false) {
    request.status = "REJECTED";
    await request.save();
    await Event.updateMany(
      { _id: { $in: [mySlot._id, otherSlot._id] } },
      { status: "SWAPPABLE" }
    );
    return res.json("Swap Rejected");
  }

  request.status = "ACCEPTED";
  await request.save();

  const tempUser = mySlot.userId;
  mySlot.userId = otherSlot.userId;
  otherSlot.userId = tempUser;

  mySlot.status = "BUSY";
  otherSlot.status = "BUSY";

  await mySlot.save();
  await otherSlot.save();

  res.json("Swap Accepted");
});

module.exports = router;
