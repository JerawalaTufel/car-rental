const express = require("express");
const { createCarAllocation, getAllCarAllocation } = require("../controllers/carAllocationController");
const router = express.Router();

router.route("/").post(createCarAllocation).get(getAllCarAllocation);

module.exports = router;
