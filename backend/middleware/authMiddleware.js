const jwt = require('jsonwebtoken');

exports.verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    
    // 1. Check if Authorization header exists and follows 'Bearer <token>' format
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        console.error("❌ Auth Error: No Bearer Token found in headers");
        return res.status(401).json({ message: "Access Denied. No Token Provided." });
    }

    const token = authHeader.split(' ')[1];

    try {
        // 2. Verify the token using your JWT_SECRET
        const verified = jwt.verify(token, process.env.JWT_SECRET);

        /**
         * 3. DATA SYNC FIX:
         * Ensure req.user always contains an 'id'.
         * Some login systems use {id: 1} while others use {userId: 1}.
         * We standardize it here so 'req.user.id' always works in controllers.
         */
        req.user = {
            id: verified.id || verified.userId || verified.sub,
            role: verified.role,
            email: verified.email
        };

        // 4. Debugging: Log this once to see if the ID is actually reaching the backend
        // console.log("✅ Authenticated User ID:", req.user.id);

        next();
    } catch (error) {
        console.error("❌ Token Verification Failed:", error.message);
        
        // Handle expired vs invalid tokens differently for better frontend UX
        const message = error.name === 'TokenExpiredError' ? "Token Expired" : "Invalid Token";
        return res.status(403).json({ message });
    }
};