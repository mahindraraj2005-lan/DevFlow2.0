module.exports = function userScope(req, res, next) {
  const raw = req.headers["x-user-email"] || req.query.userEmail || req.body?.userEmail;
  const email = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  if (!email || !email.includes("@")) {
    return res.status(401).json({ message: "Valid user email is required" });
  }
  req.userEmail = email;
  next();
};
