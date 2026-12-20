
require("dotenv").config();

const express = require("express");
const path = require("path");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const app = express();

const config = require("./config/default");
const logger = require("./logger");
const connectDb = require("./config/db");

// Admin routes
const adminAuthRouter = require("./modules/admin/auth/adminAuth.routes");
const resortCategoryRouter = require("./modules/admin/resortCategory/resortCategory.routes");
const roomRouter = require("./modules/admin/room/room.routes");
const contactRouter = require("./modules/admin/contact/contact.routes");
const adminDashboardRouter = require("./modules/admin/dashboard/dashboard.routes");

// Customer routes
const availabilityRouter = require("./modules/customer/availability/availability.routes");
const bookingRouter = require("./modules/customer/booking/booking.routes");
const customerAuthRouter = require("./modules/customer/booking/customerAuth.routes");
const groupAdventureRouter = require("./modules/customer/groupAdventure/groupAdventure.routes");

// --------------------------------------------------
// 1. APPLICATION CONFIGURATION
// --------------------------------------------------

app.set("trust proxy", 1);

app.use(cors());

app.use(
    helmet({
        crossOriginResourcePolicy: {
            policy: "cross-origin",
        },
    })
);

// --------------------------------------------------
// 2. REQUEST BODY PARSING
// --------------------------------------------------

// Razorpay webhook must receive the raw body
// for signature verification.
app.use(
    "/api/booking/webhook/razorpay",
    express.raw({
        type: "application/json",
    })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// --------------------------------------------------
// 3. RATE LIMITING
// --------------------------------------------------

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1000,
    message: {
        success: false,
        message: "Request limit reached. Please try again later.",
    },
});

app.use("/api", limiter);

// --------------------------------------------------
// 4. HEALTH CHECK
// --------------------------------------------------

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Vanavass server is running",
    });
});

// --------------------------------------------------
// 5. STATIC UPLOADS
// --------------------------------------------------

const uploadsPath = path.join(__dirname, "uploads");

app.use(
    "/uploads",
    express.static(uploadsPath)
);

// --------------------------------------------------
// 6. API ROUTES
// --------------------------------------------------

app.use("/api/adminAuth", adminAuthRouter);
app.use("/api/resortCategory", resortCategoryRouter);
app.use("/api/room", roomRouter);
app.use("/api/availability", availabilityRouter);
app.use("/api/booking", bookingRouter);
app.use("/api/customerAuth", customerAuthRouter);
app.use("/api/contact", contactRouter);
app.use("/api/admin/dashboard", adminDashboardRouter);
app.use("/api/group-adventure", groupAdventureRouter);

// --------------------------------------------------
// 7. API NOT FOUND
// --------------------------------------------------

app.use("/api", (req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found",
    });
});

// --------------------------------------------------
// 8. SERVE REACT PRODUCTION BUILD
// --------------------------------------------------

const frontendDist = path.resolve(
    __dirname,
    "../frontend/dist"
);

app.use(express.static(frontendDist));

// --------------------------------------------------
// 9. REACT ROUTER FALLBACK
// --------------------------------------------------

// Supports React Router routes such as:
// /admin
// /rooms
// /bookings
// /group-adventures

app.use((req, res, next) => {
    if (
        req.method !== "GET" ||
        req.path.startsWith("/uploads")
    ) {
        return next();
    }

    res.sendFile(
        path.join(frontendDist, "index.html"),
        (err) => {
            if (err) {
                next(err);
            }
        }
    );
});

// --------------------------------------------------
// 10. GLOBAL ERROR HANDLER
// --------------------------------------------------

app.use((err, req, res, next) => {
    logger.error(err.stack || err.message);

    if (res.headersSent) {
        return next(err);
    }

    let status = err.status || 500;
    let message = err.message || "Internal server error";

    if (err.name === "ValidationError") {
        status = 400;
        message = Object.values(err.errors)
            .map((e) => e.message)
            .join(", ");
    } else if (err.name === "CastError") {
        status = 400;
        message = `Invalid value for ${err.path}`;
    } else if (err.code === 11000) {
        status = 409;
        message = "Duplicate value";
    } else if (err.name === "MulterError") {
        status = 400;
    }

    res.status(status).json({
        success: false,
        message,
    });
});

// --------------------------------------------------
// 11. START SERVER
// --------------------------------------------------

const PORT =
    Number(process.env.PORT) ||
    Number(config.port) ||
    3000;

async function startServer() {
    try {
        // Establish database connection before accepting requests.
        await connectDb();

        app.listen(PORT, "0.0.0.0", () => {
            console.log(
                `Vanavass server running on port ${PORT}`
            );

            console.log(
                `Frontend directory: ${frontendDist}`
            );
        });

    } catch (error) {
        logger.error(
            `Server startup failed: ${error.stack || error.message}`
        );

        process.exit(1);
    }
}

startServer();
