
// routes/maintenanceRoutes.js
const express = require('express');
const router = express.Router();
const maintenanceController = require('../controllers/maintenanceController');

// Maintenance CRUD routes
router
  .route("/")
  .post(maintenanceController.createMaintenance)
  .get(maintenanceController.getAllMaintenance);

router
  .route("/:id")
  .get(maintenanceController.getMaintenanceById)
  .put(maintenanceController.updateMaintenance);

router.get('/maintenance/car/:carId', maintenanceController.getMaintenanceByCar);
router.get('/maintenance/service-type/:serviceType', maintenanceController.getMaintenanceByServiceType);
router.get('/maintenance/date-range', maintenanceController.getMaintenanceByDateRange);
router.get('/maintenance/recent', maintenanceController.getRecentMaintenance);
router.get('/maintenance/summary', maintenanceController.getMaintenanceSummary);
router.delete('/maintenance/:id', maintenanceController.deleteMaintenance);

module.exports = router;