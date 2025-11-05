const jwt = require("jsonwebtoken");
const SECRET = "SLOTSWAPPER_SECRET";

module.exports = function (req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json("Token missing");

  const token = authHeader.split(" ")[1];
  if (!token) return res.status(401).json("Token missing");

  try {
    const decoded = jwt.verify(token, SECRET);
    req.userId = decoded.userId;
    next();
  } catch {
    res.status(401).json("Invalid token");
  }
};
