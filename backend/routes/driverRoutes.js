const express = require('express');
const router = express.Router();
const {
    getAllDrivers,
    getDriverById,
    createDriver,
    updateDriver,
    updatePayment,
    deleteDriver,
    getAllDriverName
} = require('../controllers/driverController');

// Driver routes
router.route('/')
    .get(getAllDrivers)    // GET /api/drivers - Get all drivers with filters
    .post(createDriver);    // POST /api/drivers - Create new driver

router.get('/get-all-Driver-name',getAllDriverName);
    
router.route('/:id')
    .get(getDriverById)     // GET /api/drivers/:id - Get single driver
    .put(updateDriver)      // PUT /api/drivers/:id - Update driver
    .delete(deleteDriver);  // DELETE /api/drivers/:id - Delete driver

router.route('/:id/payment')
    .patch(updatePayment);  // PATCH /api/drivers/:id/payment - Update payment

module.exports = router;