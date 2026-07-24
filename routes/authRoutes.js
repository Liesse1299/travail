// routes/authRoutes.js
const express = require('express');
const authrouter = express.Router();
const authController = require('../controllers/authController');
const upload = require('../middlewares/upload');
const auth = require('../middlewares/authMiddleware');
const checkRole = require('../middlewares/checkRole');

// Routes publiques (pas besoin d'être connecté)
authrouter.post('/register', upload.single('profileImage'), authController.register);
authrouter.post('/login', authController.login);

// Routes de gestion des utilisateurs — réservées au superadmin
authrouter.post('/users', auth, checkRole('superadmin'), upload.single('profileImage'), authController.register);
authrouter.get('/users', auth, checkRole('superadmin'), authController.getUsers);
authrouter.put('/users/:id', auth, checkRole('superadmin'), upload.single('profileImage'), authController.updateUser);
authrouter.delete('/users/:id', auth, checkRole('superadmin'), authController.deleteUser);

module.exports = authrouter;