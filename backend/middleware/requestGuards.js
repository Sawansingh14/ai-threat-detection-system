const loginBuckets = new Map();

const getClientKey = (req) => {
    const forwarded = req.headers['x-forwarded-for'];
    const ip = Array.isArray(forwarded) ? forwarded[0] : (forwarded || req.ip || req.socket.remoteAddress || 'unknown');
    return String(ip);
};

const loginRateLimit = (windowMs, maxAttempts) => (req, res, next) => {
    const key = getClientKey(req);
    const now = Date.now();
    const existing = loginBuckets.get(key);

    if (!existing || now > existing.resetAt) {
        loginBuckets.set(key, { attempts: 1, resetAt: now + windowMs });
        return next();
    }

    if (existing.attempts >= maxAttempts) {
        return res.status(429).json({
            message: 'Too many login attempts. Please try again after a few minutes.'
        });
    }

    existing.attempts += 1;
    return next();
};

const requireFields = (fields) => (req, res, next) => {
    const missing = fields.filter((field) => {
        const value = req.body?.[field];
        return value === undefined || value === null || String(value).trim() === '';
    });

    if (missing.length) {
        return res.status(400).json({ message: `Missing required field(s): ${missing.join(', ')}` });
    }

    return next();
};

const validateThreatPayload = (req, res, next) => {
    const { ip, type, request_count: requestCount, payload_size: payloadSize } = req.body || {};
    const ipv4Regex = /^(25[0-5]|2[0-4]\d|1?\d?\d)\.(25[0-5]|2[0-4]\d|1?\d?\d)\.(25[0-5]|2[0-4]\d|1?\d?\d)\.(25[0-5]|2[0-4]\d|1?\d?\d)$/;

    if (!ip || !ipv4Regex.test(String(ip).trim())) {
        return res.status(400).json({ message: 'Invalid IP address format.' });
    }

    if (!type || String(type).trim().length < 3) {
        return res.status(400).json({ message: 'Threat type must be at least 3 characters.' });
    }

    if (!Number.isFinite(Number(requestCount)) || Number(requestCount) < 0) {
        return res.status(400).json({ message: 'request_count must be a non-negative number.' });
    }

    if (!Number.isFinite(Number(payloadSize)) || Number(payloadSize) < 0) {
        return res.status(400).json({ message: 'payload_size must be a non-negative number.' });
    }

    return next();
};

module.exports = {
    loginRateLimit,
    requireFields,
    validateThreatPayload
};
