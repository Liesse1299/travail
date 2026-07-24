// middlewares/checkRole.js
module.exports = (...allowedRoles) => (req, res, next) => {
  if (!req.auth || !allowedRoles.includes(req.auth.role)) {
    return res.status(403).json({ message: "Accès refusé." });
  }
  next();
};