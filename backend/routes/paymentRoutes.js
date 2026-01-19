const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/paymentController");

// Payment CRUD routes
router
  .route("/")
  .post(paymentController.addPayment)
  .get(paymentController.getAllPayments);

router
  .route("/:id")
  .get(paymentController.getPaymentById)
  .put(paymentController.updatePayment)
  .delete(paymentController.deletePayment);

// Driver payment summary
router.get(
  "/payments/driver/:driverId/summary",
  paymentController.getDriverPaymentSummary
);

// Weekly report
router.get("/payments/report/weekly", paymentController.getWeeklyReport);

// Dropdown data routes
router.get("/drivers", paymentController.getAllDrivers);
router.get("/cars", paymentController.getAllCars);

module.exports = router;
