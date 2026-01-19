const express = require("express");
const router = express.Router();
const {
  addCar,
  getCars,
  getCarById,
  updateCar,
  deleteCar,
  getAllCarNumbers,
} = require("../controllers/carController");

router.route("/").post(addCar).get(getCars);

router.get("/get-all-Car-numbers", getAllCarNumbers);

router.route("/:id").get(getCarById).put(updateCar).delete(deleteCar);

module.exports = router;
