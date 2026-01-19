// routes/permitRoutes.js
const express = require('express');
const router = express.Router();
const permitController = require('../controllers/permitController');

// Permit CRUD routes
router
  .route("/")
  .post(permitController.createPermit)
  .get(permitController.getAllPermits);
  
router
  .route("/:id")
  .put(permitController.updatePermit)
  .get(permitController.getPermitById);

router.get('/permits/car/:carId', permitController.getPermitsByCar);
router.get('/permits/expiring', permitController.getExpiringPermits);
router.get('/permits/expired', permitController.getExpiredPermits);
router.get('/permits/active', permitController.getActivePermits);
router.delete('/permits/:id', permitController.deletePermit);

module.exports = router;