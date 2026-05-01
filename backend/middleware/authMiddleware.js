const jwt = require('jsonwebtoken');
const config = require('../config');

const protect = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Access denied. Token missing.' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, config.jwtSecret);
        req.user = { id: decoded.id, role: decoded.role || 'viewer' };
        next();
    } catch {
        return res.status(401).json({ message: 'Invalid or expired token.' });
    }
};

const authorize = (...allowedRoles) => (req, res, next) => {
    if (!req.user?.role || !allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ message: 'Access denied. Insufficient permissions.' });
    }

    next();
};

module.exports = { protect, authorize };
