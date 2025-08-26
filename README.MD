# Recipe Sharing Platform API

A backend API for a recipe sharing platform built with Node.js, Express.js, and MongoDB. This API allows users to perform CRUD operations on recipes, manage their profiles, and interact with other users' content.

## Features

- User authentication (registration, login, JWT tokens)
- CRUD operations for recipes
- User profile management
- Favorite recipes functionality
- Recipe rating system
- Image upload for recipes
- Search and filtering of recipes
- Pagination

## Technologies Used

- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- Multer for file uploads
- bcryptjs for password hashing

## OOP Concepts Implemented

This project utilizes Object-Oriented Programming principles:

1. **Encapsulation**: Each class (User, Recipe) encapsulates its data and behavior
2. **Abstraction**: Complex operations are abstracted into simple method calls
3. **Modularity**: Code is organized into separate classes and modules
4. **Reusability**: Common functionality is implemented in reusable classes and methods

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd recipe-platform