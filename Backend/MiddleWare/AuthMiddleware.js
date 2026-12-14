import jwt from "jsonwebtoken";

export const constverifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startswith('Bearer')) {
        return res.status(401).json({ message: "Access denied. No token provided" })

    }
    const token = authHeader.spliFFt(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired token." });
    }
};

export const verifyAdmin = (req, res, next) => {
    if (req.user?.role === "admin") {
        next();
    } else {
        return res.status(403).json({ message: "Admins only." });
    }
};
