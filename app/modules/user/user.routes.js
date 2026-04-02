const UserController = require('./user.controller.js');
const authMiddleware = require('../../middlewares/auth.middleware');
const validateMiddleware = require('../../middlewares/validate.middleware');
const roleMiddleware = require('../../middlewares/role.middleware');

const router = require('express').Router();

// Register route
router.post('/register', validateMiddleware(['name', 'email', 'password']), UserController.register);

// Login route
router.post('/login', validateMiddleware(['email', 'password']), UserController.login);

// Get user profile
router.get('/profile', authMiddleware, roleMiddleware(['admin', 'analyst', 'viewer']), UserController.getProfile);

// Get all users (admin only)
router.get('/', authMiddleware, roleMiddleware(['admin']), UserController.getAllUsers);

// Get user by ID (admin only)
router.get('/:id', authMiddleware, roleMiddleware(['admin']), UserController.getUserById);

// Update user profile
router.put('/profile', authMiddleware, roleMiddleware(['admin', 'analyst', 'viewer']), UserController.updateProfile);

// Delete user (soft delete)
router.delete('/profile', authMiddleware, roleMiddleware(['admin']), validateMiddleware(['_id']), UserController.deleteUser);

// Recover deleted user
router.post('/:id/recover', authMiddleware, roleMiddleware(['admin']), UserController.recoverDeletedUser);

module.exports = router;