// routes/paymentRoutes.js
const express = require('express');
const router = express.Router();
const overDueController = require('../controllers/overDueController');

// Rent overdue and payment routes
router.get('/overdue-list', overDueController.getRentOverdueList);
router.get('/payments/history', overDueController.getPaymentHistory);
router.get('/payments/alerts', overDueController.getOverdueAlerts);
router.get('/payments/driver/:driverId/summary', overDueController.getDriverPaymentSummary);
router.post('/payments', overDueController.recordPayment);
router.put('/payments/:id', overDueController.updatePayment);
router.delete('/payments/:id', overDueController.deletePayment);

module.exports = router;