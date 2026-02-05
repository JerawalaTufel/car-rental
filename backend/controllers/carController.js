const { mongo } = require("mongoose");
const Car = require("../models/Car");
const Insurance = require("../models/Insurance");
const Permit = require("../models/Permit");

// @desc    Add new car
// @route   POST /api/cars
// @access  Public
exports.addCar = async (req, res) => {
  try {
    const {
      regoNumber,
      insurancePolicyNumber,
      model,
      brand,
      year,
      purchasePrice,
      purchaseDate,
      insuranceExpiry,
      permitExpiry,
      sellerName,
      status,
      notes,
      regoExpiryDate
    } = req.body;

    // Check if car with same number exists
    const carExists = await Car.findOne({ regoNumber: regoNumber });
    if (carExists) {
      return res.status(400).json({
        success: false,
        message: "Car with this number already exists",
      });
    }

    // Create new car
    const car = await Car.create({
      regoNumber,
      regoExpiryDate,
      insurancePolicyNumber,
      model,
      brand,
      year,
      purchasePrice,
      purchaseDate,
      insuranceExpiry,
      permitExpiry,
      sellerName,
      status: status || "Active",
      notes: notes || "",
    });

    res.status(201).json({
      success: true,
      message: "Car added successfully",
      data: car,
    });
  } catch (error) {
    console.error("Add Car Error:", error);

    // Handle validation errors
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: messages,
      });
    }

    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

exports.getCars = async (req, res) => {
  try {
    const {
      status,
      brand,
      assignedCar,
      page = 1,
      limit = 5,
    } = req.query;

    // Build query
    let query = {};

    // Search by car name, model, rego number

if (assignedCar && mongo.ObjectId.isValid(assignedCar)) {
  query._id = new mongo.ObjectId(assignedCar);
}
    // Filter by status
    if (status && status !== "All Statuses") {
      query.status = status;
    }

    // Filter by brand
    if (brand && brand !== "All Brands") {
      query.brand = brand;
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const aggregationPipeline = [
      // Match cars
      { $match: query },

      // Lookup insurance records
      {
        $lookup: {
          from: "insurances",
          localField: "_id",
          foreignField: "assignedCar",
          as: "insurances",
        },
      },

      // Lookup permit records
      {
        $lookup: {
          from: "permits",
          localField: "_id",
          foreignField: "assignedCar",
          as: "permits",
        },
      },

      // Lookup permit records
      {
        $lookup: {
          from: "maintenances",
          localField: "_id",
          foreignField: "assignedCar",
          as: "maintenances",
        },
      },
      // Calculate total insurance & permit amount
      {
        $addFields: {
          totalInsuranceAmount: {
            $cond: {
              if: { $gt: [{ $size: "$insurances" }, 0] },
              then: { $sum: "$insurances.amount" },
              else: 0,
            },
          },
          totalPermitAmount: {
            $cond: {
              if: { $gt: [{ $size: "$permits" }, 0] },
              then: { $sum: "$permits.amount" },
              else: 0,
            },
          },
          totalMaintenanceAmount: {
            $cond: {
              if: { $gt: [{ $size: "$maintenances" }, 0] },
              then: { $sum: "$maintenances.amount" },
              else: 0,
            },
          },
        },
      },

      // Get latest insurance
      {
        $addFields: {
          latestInsurance: {
            $cond: {
              if: { $gt: [{ $size: "$insurances" }, 0] },
              then: {
                $arrayElemAt: [
                  {
                    $sortArray: {
                      input: "$insurances",
                      sortBy: { createdAt: -1 },
                    },
                  },
                  0,
                ],
              },
              else: null,
            },
          },
        },
      },

      // Get latest permit
      {
        $addFields: {
          permitInsurance: {
            $cond: {
              if: { $gt: [{ $size: "$permits" }, 0] },
              then: {
                $arrayElemAt: [
                  {
                    $sortArray: {
                      input: "$permits",
                      sortBy: { createdAt: -1 },
                    },
                  },
                  0,
                ],
              },
              else: null,
            },
          },
        },
      },

      // Final response fields
      {
        $project: {
          regoNumber: 1,
          insurancePolicyNumber : 1,
          regoExpiryDate : 1,
          model: 1,
          brand: 1,
          status: 1,
          year: 1,
          createdAt: 1,
          updatedAt: 1,
          purchasePrice: 1,
          purchaseDate: 1,

          insuranceData: {
            $cond: {
              if: { $ne: ["$latestInsurance", null] },
              then: {
                insuranceName: "$latestInsurance.insuranceName",
                startDate: "$latestInsurance.startDate",
                expiryDate: "$latestInsurance.expiryDate",
                amount: "$latestInsurance.amount",
              },
              else: null,
            },
          },

          permitData: {
            $cond: {
              if: { $ne: ["$permitInsurance", null] },
              then: {
                startDate: "$permitInsurance.startDate",
                expiryDate: "$permitInsurance.expiryDate",
                amount: "$permitInsurance.amount",
              },
              else: null,
            },
          },

          // Totals
          totalInsuranceAmount: 1,
          totalPermitAmount: 1,
          totalMaintenanceAmount : 1
        },
      },

      // Sort by last updated
      { $sort: { updatedAt: -1 } },

      // Pagination
      { $skip: skip },
      { $limit: limitNum },
    ];

    // Count for pagination
    const total = await Car.countDocuments(query);

    const cars = await Car.aggregate(aggregationPipeline);

    res.status(200).json({
      success: true,
      count: cars.length,
      total,
      totalPages: Math.ceil(total / limitNum),
      currentPage: pageNum,
      data: cars,
    });
  } catch (error) {
    console.error("Get Cars Error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

exports.getAllCarNumbers = async (req, res) => {
  try {
    const cars = await Car.find()
      .select("regoNumber insurancePolicyNumber _id")
      .lean();

    const formattedCars = cars.map(car => ({
      _id: car._id,
      carName: car?.regoNumber, // rename regoNumber → carName
      insurancePolicyNumber : car?.insurancePolicyNumber
    }));

    res.status(200).json({
      success: true,
      count: formattedCars.length,
      data: formattedCars,
    });
  } catch (error) {
    console.error("Get getAllCarNumbers Error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};


// @desc    Get single car by ID
// @route   GET /api/cars/:id
// @access  Public
exports.getCarById = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);

    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Car not found",
      });
    }

    res.status(200).json({
      success: true,
      data: car,
    });
  } catch (error) {
    console.error("Get Car Error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

// @desc    Update car
// @route   PUT /api/cars/:id
// @access  Public
exports.updateCar = async (req, res) => {
  try {
    let car = await Car.findById(req.params.id);

    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Car not found",
      });
    }
    console.log("req.body updateCar====>", req.body);

    car = await Car.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: "Car updated successfully",
      data: car,
    });
  } catch (error) {
    console.error("Update Car Error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

// @desc    Delete car
// @route   DELETE /api/cars/:id
// @access  Public
exports.deleteCar = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);

    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Car not found",
      });
    }

    await car.deleteOne();

    res.status(200).json({
      success: true,
      message: "Car deleted successfully",
    });
  } catch (error) {
    console.error("Delete Car Error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};
