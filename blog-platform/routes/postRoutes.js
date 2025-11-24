const express = require('express');
const router = express.Router();
const { isAuthenticated, isAdmin } = require('../middleware/auth');
const { 
  getAllPosts, 
  getPostById, 
  createPost, 
  updatePost, 
  deletePost 
} = require('../controllers/postController');

// Public routes
router.get('/', getAllPosts);
router.get('/:id(\\d+)', getPostById);

// Protected routes (Admin only)
router.post('/', isAuthenticated, isAdmin, createPost);
router.put('/:id(\\d+)', isAuthenticated, isAdmin, updatePost);
router.delete('/:id(\\d+)', isAuthenticated, isAdmin, deletePost);

module.exports = router;
