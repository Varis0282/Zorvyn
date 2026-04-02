const express = require('express');
const router = express.Router();
const financeController = require('./finance.controller');
const authMiddleware = require('../../middlewares/auth.middleware');
const roleMiddleware = require('../../middlewares/role.middleware');

// Apply auth middleware to all finance routes
router.use(authMiddleware);

// Create a new finance record
router.post('/create', roleMiddleware(['admin']), financeController.createFinance);

// Get all finance records (non-deleted)
router.get('/', roleMiddleware(['admin', 'analyst']), financeController.getFinances);

// Get finance summary
router.get('/summary', roleMiddleware(['admin', 'analyst', 'viewer']), financeController.getSummary);

// Get finance record by ID
router.get('/:id', roleMiddleware(['admin']), financeController.getFinanceById);

// Update finance record
router.put('/:id', roleMiddleware(['admin']), financeController.updateFinance);

// Soft delete finance record
router.delete('/:id', roleMiddleware(['admin']), financeController.deleteFinance);

// Recover deleted finance record
router.post('/:id/recover', roleMiddleware(['admin']), financeController.recoverDeletedFinance);

module.exports = router;
