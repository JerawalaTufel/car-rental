// routes/insuranceRoutes.js
const express = require("express");
const router = express.Router();
const insuranceController = require("../controllers/insuranceController");

// Insurance CRUD routes
router
  .route("/")
  .post(insuranceController.createInsurance)
  .get(insuranceController.getAllInsurances);

router
  .route("/:id")
  .get(insuranceController.getInsuranceById)
  .put(insuranceController.updateInsurance);
router.get("/insurances/car/:carId", insuranceController.getInsurancesByCar);
router.get("/insurances/expiring", insuranceController.getExpiringInsurances);
router.get("/insurances/expired", insuranceController.getExpiredInsurances);
router.get("/insurances/active", insuranceController.getActiveInsurances);
router.delete("/insurances/:id", insuranceController.deleteInsurance);

module.exports = router;
