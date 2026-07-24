const express = require('express');
const cors = require('cors');
const path = require('path');
const sequelize = require('./config/db');
const authrouter = require('./routes/authRoutes');
const postrouter = require('./routes/postRoutes'); 

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: 'http://localhost:3001',
  credentials: true}));


app.use(express.json());

// Rendre le dossier "uploads" accessible publiquement pour voir les images plus tard
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/uploads', express.static('uploads'));
// Utilisation des routes d'authentification
app.use('/api/auth', authrouter);
app.use('/api/posts', postrouter);

// Synchronisation DB et démarrage
sequelize.sync({ alter: true })
  .then(() => {
    app.listen(PORT, () => console.log(`Serveur démarré sur le port ${PORT}`));
  })
  .catch(err => console.error(err));