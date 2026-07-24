const User = require('../models/User');
const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const RESPONSE_CODES = require('../constants/RESPONSE_CODES');
const RESPONSE_STATUS = require('../constants/RESPONSE_STATUS');

// Fonction utilitaire pour supprimer un fichier s'il existe
const deleteFile = (filePath) => {
  if (filePath) {
    fs.unlink(path.resolve(filePath), (err) => {
      if (err) console.error("Échec de la suppression du fichier :", err);
    });
  }
};

// 1. Inscription
const register = async (req, res) => {
  try {
    const { name, email, password, birthDate } = req.body;

    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      if (req.file) deleteFile(req.file.path); // Suppression du fichier envoyé inutilement
      return res.status(RESPONSE_CODES.BADREQUEST).json({
        statusCode: RESPONSE_CODES.BADREQUEST,
        httpStatus: RESPONSE_STATUS,
        message: "Cet email est déjà utilisé."
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const profile = req.file ? req.file.path : null;

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      birthDate,
      profile
    });

    return res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS,
      message: "Utilisateur créé avec succès !",
      userId: newUser.id
    });
  } catch (error) {
    if (req.file) deleteFile(req.file.path); // Suppression en cas d'erreur serveur
    console.error("Erreur d'inscription détectée :", error);
    return res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS,
      message: "Erreur interne du serveur.",
      error: error.message
    });
  }
};

// 2. Connexion
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(RESPONSE_CODES.UNAUTHORIZED).json({
        statusCode: RESPONSE_CODES.UNAUTHORIZED,
        httpStatus: RESPONSE_STATUS,
        message: "Email ou mot de passe incorrect."
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(RESPONSE_CODES.UNAUTHORIZED).json({
        statusCode: RESPONSE_CODES.UNAUTHORIZED,
        httpStatus: RESPONSE_STATUS,
        message: "Email ou mot de passe incorrect."
      });
    }

    // Génération du token JWT avec userId ET role
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS,
      message: "Connexion réussie !",
      token, // ⚠️ le frontend en a besoin pour les requêtes suivantes
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        profile: user.profile,
        birthDate: user.birthDate,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS,
      message: "Erreur lors de la connexion.",
      error: error.message
    });
  }
};
// 3. Liste des utilisateurs
const getUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'profile', 'birthDate', 'role']
    });

    return res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS,
      message: "Liste des utilisateurs récupérée.",
      users
    });
  } catch (error) {
    return res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS,
      message: "Erreur lors de la récupération des utilisateurs.",
      error: error.message
    });
  }
};

// 4. Modifier un utilisateur
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, birthDate } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      if (req.file) deleteFile(req.file.path);
      return res.status(RESPONSE_CODES.BADREQUEST).json({
        statusCode: RESPONSE_CODES.BADREQUEST,
        httpStatus: RESPONSE_STATUS,
        message: "Utilisateur introuvable."
      });
    }

    const updateData = { name, email, birthDate };

    if (req.file) {
      if (user.profile) deleteFile(user.profile); // Supprime l'ancienne photo du disque
      updateData.profile = req.file.path;
    }

    await user.update(updateData);

    return res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS,
      message: "Utilisateur mis à jour avec succès.",
      user
    });
  } catch (error) {
    if (req.file) deleteFile(req.file.path);
    console.error("Erreur de mise à jour :", error);
    return res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS,
      message: "Erreur lors de la mise à jour.",
      error: error.message
    });
  }
};

// 5. Supprimer un utilisateur
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(RESPONSE_CODES.BADREQUEST).json({
        statusCode: RESPONSE_CODES.BADREQUEST,
        httpStatus: RESPONSE_STATUS,
        message: "Utilisateur introuvable."
      });
    }

    if (user.profile) deleteFile(user.profile); // Supprime la photo lors de la suppression de l'utilisateur

    await user.destroy();

    return res.status(RESPONSE_CODES.OK).json({
      statusCode: RESPONSE_CODES.OK,
      httpStatus: RESPONSE_STATUS,
      message: "Utilisateur supprimé avec succès."
    });
  } catch (error) {
    return res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
      statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
      httpStatus: RESPONSE_STATUS,
      message: "Erreur lors de la suppression.",
      error: error.message
    });
  }
};

module.exports = {
  register,
  login,
  getUsers,
  updateUser,
  deleteUser
};