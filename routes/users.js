const express = require('express');
const router = express.Router();
const upload = require('../middlewares/upload');
const User = require('../models/User');
const bcrypt = require('bcrypt'); // si tu hash déjà le password

// CREATE
router.post('/users', upload.single('profile'), async (req, res) => {
  try {
    const { name, email, password, birthDate } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const profile = req.file ? `uploads/profiles/${req.file.filename}` : null;

    const user = await User.create({
      name, email, password: hashedPassword, birthDate, profile
    });

    res.status(201).json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE
router.put('/users/:id', upload.single('profile'), async (req, res) => {
  try {
    const { name, email, birthDate } = req.body;
    const updateData = { name, email, birthDate };

    if (req.file) {
      updateData.profile = `uploads/profiles/${req.file.filename}`;
    }

    const [updated] = await User.update(updateData, { where: { id: req.params.id } });
    if (!updated) return res.status(404).json({ error: 'Utilisateur non trouvé' });

    const user = await User.findByPk(req.params.id);
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET all
router.get('/users', async (req, res) => {
  const users = await User.findAll();
  res.json(users);
});

module.exports = router;