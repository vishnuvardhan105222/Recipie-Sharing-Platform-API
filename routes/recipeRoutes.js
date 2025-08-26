const express = require('express');
const router = express.Router();
const Recipe = require('../models/Recipe');
const auth = require('../middleware/auth');

// Create recipe
router.post('/', auth, async (req, res) => {
  try {
    const recipe = await Recipe.create(req.body, req.user.id);
    res.status(201).json(recipe);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

// Get all recipes
router.get('/', async (req, res) => {
  try {
    const recipes = await Recipe.getAll();
    res.json(recipes);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

// Get recipe by ID
router.get('/:id', async (req, res) => {
  try {
    const recipe = await Recipe.getById(req.params.id);
    res.json(recipe);
  } catch (err) {
    res.status(404).json({ msg: err.message });
  }
});

// Update recipe
router.put('/:id', auth, async (req, res) => {
  try {
    const updated = await Recipe.update(req.params.id, req.body, req.user.id);
    res.json(updated);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

// Delete recipe
router.delete('/:id', auth, async (req, res) => {
  try {
    const result = await Recipe.delete(req.params.id, req.user.id);
    res.json(result);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
});

module.exports = router;