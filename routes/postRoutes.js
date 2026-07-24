// routes/postRoutes.js
const express = require('express');
const postrouter = express.Router();
const postController = require('../controllers/postController');
const checkRole = require('../middlewares/checkRole');
const auth = require('../middlewares/authMiddleware'); // Notre barrière de sécurité

const upload = require('../middlewares/upload'); // Pour gérer l'image du post

// Toutes ces routes demandent d'être connecté grâce au middleware "auth"

// Créer une publication : réservé aux admin et superadmin
postrouter.post('/', auth, checkRole('admin', 'superadmin'), upload.single('postImage'), postController.createPost);

// Lire les publications (toutes pour superadmin, les siennes pour admin — géré dans le contrôleur)
postrouter.get('/', auth, postController.getMyPosts);

// Modifier une publication : réservé aux admin et superadmin (le contrôleur gère "les siennes" vs "toutes")
postrouter.put('/:id', auth, checkRole('admin', 'superadmin'), upload.single('postImage'), postController.updatePost);

// Supprimer une publication : réservé aux admin et superadmin
postrouter.delete('/:id', auth, checkRole('admin', 'superadmin'), postController.deletePost);

module.exports = postrouter;