const express = require("express");
const { driverReport } = require("../controllers/driverReportController");
const router = express.Router();

router.get('/:driverId',driverReport);

module.exports = router;
