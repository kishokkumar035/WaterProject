
const jwt = require("jsonwebtoken");

const authenticateToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        // Prefer the existing Bearer token.
        const bearerToken =
            authHeader && authHeader.startsWith("Bearer ")
                ? authHeader.split(" ")[1]
                : null;

        // Fall back to the shared HttpOnly cookie.
        const cookieToken = req.cookies?.canmate_token;

        const token = bearerToken || cookieToken;

        if (!token) {
            return res.status(401).json({
                message: "Access denied. Token required."
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

module.exports = authenticateToken;
