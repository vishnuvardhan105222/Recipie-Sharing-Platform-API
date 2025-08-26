const Recipe = require('../models/Recipe');
const User = require('../models/User');
const { validationResult } = require('express-validator');

class RecipeController {
  // Get all recipes with pagination and filtering
  static async getAllRecipes(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;
      
      // Build filter object
      const filter = {};
      
      if (req.query.tags) {
        filter.tags = { $in: req.query.tags.split(',') };
      }
      
      if (req.query.difficulty) {
        filter.difficulty = req.query.difficulty;
      }
      
      if (req.query.author) {
        filter.author = req.query.author;
      }
      
      if (req.query.search) {
        filter.$or = [
          { title: { $regex: req.query.search, $options: 'i' } },
          { description: { $regex: req.query.search, $options: 'i' } },
          { tags: { $in: [new RegExp(req.query.search, 'i')] } }
        ];
      }

      // Sort options
      let sort = { createdAt: -1 };
      if (req.query.sort === 'rating') {
        sort = { averageRating: -1 };
      } else if (req.query.sort === 'prepTime') {
        sort = { 'prepTime.value': 1 };
      }

      const recipes = await Recipe.find(filter)
        .populate('author', 'username profile')
        .sort(sort)
        .skip(skip)
        .limit(limit);

      const total = await Recipe.countDocuments(filter);

      res.status(200).json({
        recipes,
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalRecipes: total
      });
    } catch (error) {
      next(error);
    }
  }

  // Get single recipe by ID
  static async getRecipeById(req, res, next) {
    try {
      const { id } = req.params;

      const recipe = await Recipe.findById(id).populate('author', 'username profile');
      if (!recipe) {
        const error = new Error('Recipe not found');
        error.statusCode = 404;
        throw error;
      }

      res.status(200).json({ recipe });
    } catch (error) {
      next(error);
    }
  }

  // Create new recipe
  static async createRecipe(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        const error = new Error('Validation failed');
        error.statusCode = 422;
        error.data = errors.array();
        throw error;
      }

      const {
        title,
        description,
        ingredients,
        instructions,
        prepTime,
        cookTime,
        servings,
        difficulty,
        tags
      } = req.body;

      // Handle image upload if any
      const images = req.files ? req.files.map(file => file.path) : [];

      const recipe = new Recipe({
        title,
        description,
        ingredients: JSON.parse(ingredients),
        instructions: JSON.parse(instructions),
        images,
        prepTime: JSON.parse(prepTime),
        cookTime: JSON.parse(cookTime),
        servings,
        difficulty,
        tags: tags ? JSON.parse(tags) : [],
        author: req.userId
      });

      const savedRecipe = await recipe.save();
      await savedRecipe.populate('author', 'username profile');

      res.status(201).json({
        message: 'Recipe created successfully',
        recipe: savedRecipe
      });
    } catch (error) {
      next(error);
    }
  }

  // Update recipe
  static async updateRecipe(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        const error = new Error('Validation failed');
        error.statusCode = 422;
        error.data = errors.array();
        throw error;
      }

      const { id } = req.params;
      const {
        title,
        description,
        ingredients,
        instructions,
        prepTime,
        cookTime,
        servings,
        difficulty,
        tags
      } = req.body;

      const recipe = await Recipe.findById(id);
      if (!recipe) {
        const error = new Error('Recipe not found');
        error.statusCode = 404;
        throw error;
      }

      // Check if user is the author
      if (recipe.author.toString() !== req.userId) {
        const error = new Error('Not authorized to update this recipe');
        error.statusCode = 403;
        throw error;
      }

      // Handle image upload if any
      if (req.files && req.files.length > 0) {
        recipe.images = req.files.map(file => file.path);
      }

      // Update recipe fields
      if (title) recipe.title = title;
      if (description) recipe.description = description;
      if (ingredients) recipe.ingredients = JSON.parse(ingredients);
      if (instructions) recipe.instructions = JSON.parse(instructions);
      if (prepTime) recipe.prepTime = JSON.parse(prepTime);
      if (cookTime) recipe.cookTime = JSON.parse(cookTime);
      if (servings) recipe.servings = servings;
      if (difficulty) recipe.difficulty = difficulty;
      if (tags) recipe.tags = JSON.parse(tags);

      const updatedRecipe = await recipe.save();
      await updatedRecipe.populate('author', 'username profile');

      res.status(200).json({
        message: 'Recipe updated successfully',
        recipe: updatedRecipe
      });
    } catch (error) {
      next(error);
    }
  }

  // Delete recipe
  static async deleteRecipe(req, res, next) {
    try {
      const { id } = req.params;

      const recipe = await Recipe.findById(id);
      if (!recipe) {
        const error = new Error('Recipe not found');
        error.statusCode = 404;
        throw error;
      }

      // Check if user is the author
      if (recipe.author.toString() !== req.userId) {
        const error = new Error('Not authorized to delete this recipe');
        error.statusCode = 403;
        throw error;
      }

      await Recipe.findByIdAndDelete(id);

      // Remove recipe from users' favorites
      await User.updateMany(
        { favorites: id },
        { $pull: { favorites: id } }
      );

      res.status(200).json({ message: 'Recipe deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  // Rate a recipe
  static async rateRecipe(req, res, next) {
    try {
      const { id } = req.params;
      const { rating } = req.body;

      if (!rating || rating < 1 || rating > 5) {
        const error = new Error('Rating must be between 1 and 5');
        error.statusCode = 422;
        throw error;
      }

      const recipe = await Recipe.findById(id);
      if (!recipe) {
        const error = new Error('Recipe not found');
        error.statusCode = 404;
        throw error;
      }

      // Check if user has already rated this recipe
      const existingRatingIndex = recipe.ratings.findIndex(
        r => r.user.toString() === req.userId
      );

      if (existingRatingIndex !== -1) {
        // Update existing rating
        recipe.ratings[existingRatingIndex].rating = rating;
      } else {
        // Add new rating
        recipe.ratings.push({
          user: req.userId,
          rating
        });
      }

      // Update average rating
      recipe.updateAverageRating();
      await recipe.save();

      res.status(200).json({
        message: 'Recipe rated successfully',
        averageRating: recipe.averageRating
      });
    } catch (error) {
      next(error);
    }
  }

  // Get recipes by user
  static async getRecipesByUser(req, res, next) {
    try {
      const { userId } = req.params;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;

      const user = await User.findById(userId);
      if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
      }

      const recipes = await Recipe.find({ author: userId })
        .populate('author', 'username profile')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await Recipe.countDocuments({ author: userId });

      res.status(200).json({
        recipes,
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalRecipes: total
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = RecipeController;