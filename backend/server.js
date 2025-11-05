const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const authRoutes = require("./routes/auth");
const eventRoutes = require("./routes/event");
const swapRoutes = require("./routes/swap");


const app = express();


app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/slotswapper");

app.get("/", (req, res) => {
  res.send("SlotSwapper API Running");
});
app.use("/api/auth", authRoutes);

app.use("/api/events", eventRoutes);
app.use("/api", swapRoutes);

app.listen(5000, () => console.log("Server running on port 5000"));
