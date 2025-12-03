const jwt = require("jsonwebtoken");

// Middleware to verify vendor token
const verifyVendor = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ error: "No token provided" });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        // Make sure the token belongs to a vendor
        if (!decoded.id) {
            return res.status(403).json({ error: "Invalid token - not a vendor" });
        }
        req.vendorId = decoded.id; // attach vendor ID to request
        next();
    } catch (error) {
        return res.status(403).json({ error: "Invalid or expired token" });
    }
};

// Middleware to verify user token
const verifyUser = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ error: "No token provided" });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        // Make sure the token belongs to a user
        if (!decoded.id) {
            return res.status(403).json({ error: "Invalid token - not a user" });
        }
        req.userId = decoded.id; // attach user ID to request
        next();
    } catch (error) {
        return res.status(403).json({ error: "Invalid or expired token" });
    }
};

module.exports = {
    verifyVendor,
    verifyUser
};