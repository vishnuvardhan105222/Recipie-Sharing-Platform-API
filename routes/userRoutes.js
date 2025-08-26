const express = require('express');
const router = express.Router();
const User = require('../models/User');
const auth = require('../middleware/auth');

// Register
router.post('/register', async (req, res) => {
  try {
    const result = await User.register(req.body);
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await User.login(email, password);
    res.json(result);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

// Get profile
router.get('/profile', auth, async (req, res) => {
  try {
    const profile = await User.getProfile(req.user.id);
    res.json(profile);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

// Update profile
router.put('/profile', auth, async (req, res) => {
  try {
    const updated = await User.updateProfile(req.user.id, req.body);
    res.json(updated);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

module.exports = router;