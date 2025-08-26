const mongoose = require('mongoose');

const recipeSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  ingredients: [{ type: String, required: true }],
  instructions: [{ type: String, required: true }],
  image: { type: String }, // Optional image URL
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
});

const RecipeModel = mongoose.model('Recipe', recipeSchema);

class Recipe {
  constructor() {
    // Private properties (encapsulation)
    this.model = RecipeModel;
  }

  // Create recipe
  static async create(recipeData, userId) {
    const { title, description, ingredients, instructions, image } = recipeData;

    // Validation
    if (!title || !description || !ingredients || !instructions) {
      throw new Error('All required fields must be provided');
    }
    if (!Array.isArray(ingredients) || !Array.isArray(instructions)) {
      throw new Error('Ingredients and instructions must be arrays');
    }

    try {
      const recipe = new RecipeModel({ ...recipeData, userId });
      await recipe.save();
      return recipe;
    } catch (err) {
      throw err;
    }
  }

  // Get all recipes
  static async getAll() {
    try {
      return await RecipeModel.find().populate('userId', 'name email');
    } catch (err) {
      throw err;
    }
  }

  // Get recipe by ID
  static async getById(id) {
    try {
      const recipe = await RecipeModel.findById(id).populate('userId', 'name email');
      if (!recipe) throw new Error('Recipe not found');
      return recipe;
    } catch (err) {
      throw err;
    }
  }

  // Update recipe
  static async update(id, updateData, userId) {
    try {
      const recipe = await RecipeModel.findById(id);
      if (!recipe) throw new Error('Recipe not found');
      if (recipe.userId.toString() !== userId) throw new Error('Unauthorized');

      Object.assign(recipe, updateData);
      await recipe.save();
      return recipe;
    } catch (err) {
      throw err;
    }
  }

  // Delete recipe
  static async delete(id, userId) {
    try {
      const recipe = await RecipeModel.findById(id);
      if (!recipe) throw new Error('Recipe not found');
      if (recipe.userId.toString() !== userId) throw new Error('Unauthorized');

      await recipe.remove();
      return { msg: 'Recipe deleted' };
    } catch (err) {
      throw err;
    }
  }
}

module.exports = { Recipe, model: RecipeModel };
module.exports = Recipe;