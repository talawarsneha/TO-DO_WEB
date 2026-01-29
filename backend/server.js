// Import required dependencies
const express = require('express');           // Web framework for building REST APIs
const mongoose = require('mongoose');         // MongoDB object modeling tool for database operations
const cors = require('cors');                 // Middleware to enable Cross-Origin Resource Sharing
require('dotenv').config();                   // Load environment variables from .env file

// Initialize Express application
const app = express();
const Todo = require('./models/Todo');         // Import Todo model for database schema

// Middleware configuration
app.use(cors());                              // Enable CORS for all routes (allows frontend to communicate)
app.use(express.json());                      // Parse incoming JSON request bodies

// Root route for health checks and deployment platforms
app.get('/', (req, res) => {
  res.json({ 
    message: 'Todo API Server is running!',
    version: '1.0.0',
    endpoints: {
      todos: '/api/todos',
      addTodo: 'POST /api/todos',
      updateTodo: 'PUT /api/todos/:id',
      deleteTodo: 'DELETE /api/todos/:id'
    }
  });
});

// Database connection setup
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/todoapp')
  .then(() => console.log('MongoDB Connected'))    // Success callback
  .catch(err => {
    console.error('MongoDB error:', err);
    console.log('Continuing without database...');
  });

// GET endpoint: Retrieve all todos
// Route: GET /api/todos
// Purpose: Fetch all todos from database, sorted by creation date (newest first)
app.get('/api/todos', async (req, res) => {
  try {
    // Find all todos in database and sort by createdAt in descending order
    const todos = await Todo.find().sort({ createdAt: -1 });
    res.json(todos);                           // Send todos as JSON response
  } catch (err) {
    // Handle server errors with proper HTTP status code
    res.status(500).json({ message: err.message });
  }
});

// POST endpoint: Create a new todo
// Route: POST /api/todos
// Purpose: Create a new todo item with text from request body
app.post('/api/todos', async (req, res) => {
  try {
    // Create new todo with text from request body and completed set to false
    const todo = await Todo.create({ text: req.body.text, completed: false });
    res.status(201).json(todo);                 // Send 201 status with created todo
  } catch (err) {
    // Handle validation or creation errors
    res.status(400).json({ message: err.message });
  }
});

// PUT endpoint: Update an existing todo
// Route: PUT /api/todos/:id
// Purpose: Update todo by ID using data from request body
app.put('/api/todos/:id', async (req, res) => {
  try {
    // Find todo by ID and update with request body data
    const todo = await Todo.findByIdAndUpdate(
      req.params.id,                            // Todo ID from URL parameter
      req.body,                                 // Update data from request body
      { new: true, runValidators: true }        // Options: return updated doc, run validation
    );
    if (!todo) return res.status(404).json({ message: 'Todo not found' });
    res.json(todo);                             // Send updated todo as response
  } catch (err) {
    // Handle validation or update errors
    res.status(400).json({ message: err.message });
  }
});

// DELETE endpoint: Delete a todo
// Route: DELETE /api/todos/:id
// Purpose: Remove todo from database by ID
app.delete('/api/todos/:id', async (req, res) => {
  try {
    // Find todo by ID and delete it
    const todo = await Todo.findByIdAndDelete(req.params.id);
    if (!todo) return res.status(404).json({ message: 'Todo not found' });
    res.json({ message: 'Deleted' });           // Send success message
  } catch (err) {
    // Handle deletion errors
    res.status(500).json({ message: err.message });
  }
});

// Handle 404 errors for undefined routes
app.use('*', (req, res) => {
  res.status(404).json({ 
    message: 'Route not found',
    availableRoutes: {
      root: '/',
      todos: '/api/todos',
      addTodo: 'POST /api/todos',
      updateTodo: 'PUT /api/todos/:id',
      deleteTodo: 'DELETE /api/todos/:id'
    }
  });
});

// Server configuration and startup
const PORT = process.env.PORT || 5000;         // Use environment port or default to 5000
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
