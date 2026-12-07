const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
    {
        room: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Room",
            required: [true, "Room is required"],
            index: true,
        },

        checkIn: { type: Date, required: [true, "Check-in date is required"] },
        checkOut: { type: Date, required: [true, "Check-out date is required"] },

        units: { type: Number, min: [1, "At least one room is required"], default: 1 },
        adults: { type: Number, min: 1, default: 1 },
        children: { type: Number, min: 0, default: 0 },

        guest: {
            name: { type: String, trim: true, default: "" },
            email: { type: String, trim: true, lowercase: true, default: "" },
            phone: { type: String, trim: true, default: "" },
        },

        totalAmount: { type: Number, min: 0, default: 0 },

        status: {
            type: String,
            enum: ["pending", "confirmed", "cancelled", "completed"],
            default: "pending",
            index: true,
        },
    },
    { timestamps: true }
);

bookingSchema.path("checkOut").validate(function (value) {
    return !this.checkIn || value > this.checkIn;
}, "Check-out must be after check-in");

bookingSchema.index({ room: 1, status: 1, checkIn: 1, checkOut: 1 });

const Booking = mongoose.model("Booking", bookingSchema);

module.exports = Booking;