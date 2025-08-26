const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const UserModel = mongoose.model('User', userSchema);

class User {
  constructor() {
    // Private properties (encapsulation)
    this.model = UserModel;
  }

  // User registration
  static async register(userData) {
    const { name, email, password } = userData;

    // Validation
    if (!name || !email || !password) {
      throw new Error('All fields are required');
    }
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }

    try {
      let user = await UserModel.findOne({ email });
      if (user) throw new Error('User already exists');

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      user = new UserModel({ name, email, password: hashedPassword });
      await user.save();

      const payload = { user: { id: user.id } };
      const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

      return { user: { id: user.id, name, email }, token };
    } catch (err) {
      throw err;
    }
  }

  // User login
  static async login(email, password) {
    // Validation
    if (!email || !password) {
      throw new Error('Email and password are required');
    }

    try {
      const user = await UserModel.findOne({ email });
      if (!user) throw new Error('Invalid credentials');

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) throw new Error('Invalid credentials');

      const payload = { user: { id: user.id } };
      const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

      return { user: { id: user.id, name: user.name, email }, token };
    } catch (err) {
      throw err;
    }
  }

  // Get user profile
  static async getProfile(id) {
    try {
      const user = await UserModel.findById(id).select('-password');
      if (!user) throw new Error('User not found');
      return user;
    } catch (err) {
      throw err;
    }
  }

  // Update user profile
  static async updateProfile(id, updateData) {
    const { name, email, password } = updateData;

    try {
      const user = await UserModel.findById(id);
      if (!user) throw new Error('User not found');

      if (name) user.name = name;
      if (email) user.email = email;
      if (password) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);
      }

      await user.save();
      return user;
    } catch (err) {
      throw err;
    }
  }
}

module.exports = { User, model: UserModel };
module.exports = User;