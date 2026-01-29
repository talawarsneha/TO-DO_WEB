// Import React hooks and dependencies
import React, { useState, useEffect } from 'react';  // React library with hooks for state and lifecycle
import axios from 'axios';                            // HTTP client for API requests
import './Todo.css';                                 // Component-specific styles

// API endpoint URL for backend server
const API_URL = 'http://localhost:5000/api/todos';

// Main Todo component - manages todo list state and operations
const Todo = () => {
  // State management with useState hooks
  const [todos, setTodos] = useState([]);           // Array to store all todos
  const [newTodo, setNewTodo] = useState('');        // Input value for new todo
  const [editingId, setEditingId] = useState(null);  // ID of todo being edited
  const [editText, setEditText] = useState('');      // Text content for editing
  const [loading, setLoading] = useState(false);     // Loading state for async operations
  const [error, setError] = useState('');           // Error message state

  // useEffect hook - runs once when component mounts
  useEffect(() => {
    fetchTodos();  // Load initial todos from API
  }, []);  // Empty dependency array means this runs only once

  // Function to fetch all todos from the backend API
  const fetchTodos = async () => {
    try {
      const { data } = await axios.get(API_URL);  // GET request to fetch todos
      setTodos(data);                             // Update state with fetched todos
    } catch (err) {
      setError('Failed to load todos');           // Set error message on failure
    }
  };

  // Function to add a new todo item
  const addTodo = async (e) => {
    e.preventDefault();                           // Prevent form from refreshing page
    if (!newTodo.trim()) return;                  // Don't add empty todos

    try {
      setLoading(true);                           // Set loading state to true
      const { data } = await axios.post(API_URL, { text: newTodo, completed: false });
      setTodos([data, ...todos]);                 // Add new todo at beginning of array
      setNewTodo('');                             // Clear input field
      setError('');                               // Clear any previous errors
    } catch (err) {
      setError('Failed to add todo');             // Set error message on failure
    } finally {
      setLoading(false);                          // Always set loading to false
    }
  };

  // Function to update an existing todo
  const updateTodo = async (id, updates) => {
    try {
      const { data } = await axios.put(`${API_URL}/${id}`, updates);  // PUT request to update
      setTodos(todos.map(todo => todo._id === id ? data : todo));     // Update specific todo in array
      setError('');                                                   // Clear any previous errors
    } catch (err) {
      setError('Failed to update todo');                              // Set error message on failure
    }
  };

  // Function to toggle todo completion status
  const toggleComplete = (id) => {
    const todo = todos.find(t => t._id === id);      // Find the todo by ID
    updateTodo(id, { completed: !todo.completed });  // Toggle completed status
  };

  // Function to save edited todo text
  const saveEdit = (id) => {
    if (!editText.trim()) return;                     // Don't save empty text
    updateTodo(id, { text: editText.trim() });        // Update todo with new text
    setEditingId(null);                               // Exit editing mode
  };

  // Function to delete a todo item
  const deleteTodo = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);                    // DELETE request to remove todo
      setTodos(todos.filter(todo => todo._id !== id));           // Remove todo from state array
      setError('');                                               // Clear any previous errors
    } catch (err) {
      setError('Failed to delete todo');                          // Set error message on failure
    }
  };

  // Function to start editing a todo
  const startEditing = (id, text) => {
    setEditingId(id);        // Set which todo is being edited
    setEditText(text);       // Set the current text for editing
  };

  // JSX return statement - component's UI structure
  return (
    <div className="todo-container">
      <h1>My Todo List</h1>
      
      {/* Error message display - only shows when error exists */}
      {error && <div className="error">{error}</div>}
      
      {/* Form for adding new todos */}
      <form onSubmit={addTodo} className="todo-form">
        <input
          type="text"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}  // Update state on input change
          placeholder="What needs to be done?"
          disabled={loading}                            // Disable during loading state
        />
        <button type="submit" disabled={loading}>      {/* Disable button during loading */}
          Add
        </button>
      </form>

      {/* Todo list display */}
      <ul className="todo-list">
        {/* Conditional rendering: show message if no todos, otherwise show todo list */}
        {todos.length === 0 ? (
          <li className="no-todos">No todos yet</li>
        ) : (
          todos.map((todo) => (
            <li key={todo._id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
              {/* Checkbox for marking todo as complete */}
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleComplete(todo._id)}  // Toggle completion on change
              />
              
              {/* Conditional rendering: show edit input or todo text */}
              {editingId === todo._id ? (
                <input
                  type="text"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}  // Update edit text
                  onBlur={() => saveEdit(todo._id)}              // Save when input loses focus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveEdit(todo._id);   // Save on Enter key
                    if (e.key === 'Escape') setEditingId(null);  // Cancel on Escape key
                  }}
                  autoFocus                                     // Auto-focus when editing starts
                />
              ) : (
                <span onDoubleClick={() => startEditing(todo._id, todo.text)}>
                  {todo.text}                                    {/* Display todo text */}
                </span>
              )}
              
              {/* Action buttons for edit and delete */}
              <div className="actions">
                <button onClick={() => 
                  editingId === todo._id ? saveEdit(todo._id) : startEditing(todo._id, todo.text)
                }>
                  {editingId === todo._id ? '💾' : '✏️'}  {/* Show save or edit icon */}
                </button>
                <button onClick={() => deleteTodo(todo._id)}>
                  🗑️                                            {/* Delete icon */}
                </button>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
};

export default Todo;  // Export component for use in other files
