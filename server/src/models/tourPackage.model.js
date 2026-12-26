import mongoose from "mongoose";

const availableCarSchema = new mongoose.Schema(
  {
    car: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
      required: [true, "Car is required"],
    },

    packagePrice: {
      type: Number,
      required: [true, "Package price is required"],
      min: [0, "Package price cannot be negative"],
    },
  },
  {
    _id: false,
  }
);

const tourPackageSchema = new mongoose.Schema(
  {
    packageName: {
      type: String,
      required: [true, "Package name is required"],
      trim: true,
    },

    destination: {
      type: String,
      required: [true, "Destination is required"],
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },

    duration: {
      type: String,
      required: [true, "Duration is required"],
      trim: true,
    },

    availableCars: {
      type: [availableCarSchema],
      required: true,
      validate: {
        validator: (cars) => Array.isArray(cars) && cars.length > 0,
        message: "At least one available car is required",
      },
    },

    image: {
      url: {
        type: String,
        required: [true, "Package image is required"],
      },
      fileId: {
        type: String,
        required: [true, "Image file ID is required"],
      },
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

tourPackageSchema.index({
  isDeleted: 1,
  isActive: 1,
  createdAt: -1,
});

tourPackageSchema.index({
  "availableCars.car": 1,
});

const TourPackage = mongoose.model(
  "TourPackage",
  tourPackageSchema
);

export default TourPackage;