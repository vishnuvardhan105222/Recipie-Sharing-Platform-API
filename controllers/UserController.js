const User = require('../models/User');
const Recipe = require('../models/Recipe');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

class UserController {
  // User registration
  static async register(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        const error = new Error('Validation failed');
        error.statusCode = 422;
        error.data = errors.array();
        throw error;
      }

      const { username, email, password, firstName, lastName } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({
        $or: [{ email }, { username }]
      });

      if (existingUser) {
        const error = new Error('User already exists');
        error.statusCode = 409;
        throw error;
      }

      // Create new user
      const user = new User({
        username,
        email,
        password,
        profile: {
          firstName,
          lastName
        }
      });

      const savedUser = await user.save();

      // Generate JWT token
      const token = jwt.sign(
        { userId: savedUser._id.toString() },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(201).json({
        message: 'User created successfully',
        token,
        user: savedUser
      });
    } catch (error) {
      next(error);
    }
  }

  // User login
  static async login(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        const error = new Error('Validation failed');
        error.statusCode = 422;
        error.data = errors.array();
        throw error;
      }

      const { email, password } = req.body;

      // Find user by email
      const user = await User.findOne({ email });
      if (!user) {
        const error = new Error('Invalid credentials');
        error.statusCode = 401;
        throw error;
      }

      // Check password
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        const error = new Error('Invalid credentials');
        error.statusCode = 401;
        throw error;
      }

      // Generate JWT token
      const token = jwt.sign(
        { userId: user._id.toString() },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(200).json({
        message: 'Login successful',
        token,
        user
      });
    } catch (error) {
      next(error);
    }
  }

  // Get user profile
  static async getProfile(req, res, next) {
    try {
      const user = await User.findById(req.userId);
      if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
      }

      res.status(200).json({ user });
    } catch (error) {
      next(error);
    }
  }

  // Update user profile
  static async updateProfile(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        const error = new Error('Validation failed');
        error.statusCode = 422;
        error.data = errors.array();
        throw error;
      }

      const { firstName, lastName, bio } = req.body;
      
      const user = await User.findById(req.userId);
      if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
      }

      // Update profile fields
      if (firstName) user.profile.firstName = firstName;
      if (lastName) user.profile.lastName = lastName;
      if (bio) user.profile.bio = bio;

      const updatedUser = await user.save();

      res.status(200).json({
        message: 'Profile updated successfully',
        user: updatedUser
      });
    } catch (error) {
      next(error);
    }
  }

  // Get user's favorite recipes
  static async getFavorites(req, res, next) {
    try {
      const user = await User.findById(req.userId).populate('favorites');
      if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
      }

      res.status(200).json({ favorites: user.favorites });
    } catch (error) {
      next(error);
    }
  }

  // Add recipe to favorites
  static async addToFavorites(req, res, next) {
    try {
      const { recipeId } = req.params;

      const user = await User.findById(req.userId);
      if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
      }

      // Check if recipe exists
      const recipe = await Recipe.findById(recipeId);
      if (!recipe) {
        const error = new Error('Recipe not found');
        error.statusCode = 404;
        throw error;
      }

      // Check if already in favorites
      if (user.favorites.includes(recipeId)) {
        const error = new Error('Recipe already in favorites');
        error.statusCode = 409;
        throw error;
      }

      user.favorites.push(recipeId);
      await user.save();

      res.status(200).json({
        message: 'Recipe added to favorites',
        favorites: user.favorites
      });
    } catch (error) {
      next(error);
    }
  }

  // Remove recipe from favorites
  static async removeFromFavorites(req, res, next) {
    try {
      const { recipeId } = req.params;

      const user = await User.findById(req.userId);
      if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
      }

      // Check if recipe is in favorites
      if (!user.favorites.includes(recipeId)) {
        const error = new Error('Recipe not in favorites');
        error.statusCode = 404;
        throw error;
      }

      user.favorites = user.favorites.filter(
        fav => fav.toString() !== recipeId
      );
      await user.save();

      res.status(200).json({
        message: 'Recipe removed from favorites',
        favorites: user.favorites
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = UserController;