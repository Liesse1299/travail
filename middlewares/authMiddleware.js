// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  try {
    // 1. Récupérer le token dans l'en-tête "Authorization" (Format conventionnel : "Bearer TOKEN")
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: "Accès refusé. Token manquant ou invalide." });
    }

    const token = authHeader.split(' ')[1];

    // 2. Vérifier et décoder le token
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Ajouter l'ID et le rôle de l'utilisateur décodé dans l'objet "req"
    req.auth = { 
      userId: decodedToken.userId,
      role: decodedToken.role 
    };

    // 4. Passer au middleware ou controller suivant
    next();
  } catch (error) {
    res.status(401).json({ message: "Requête non authentifiée.", error: error.message });
  }
};