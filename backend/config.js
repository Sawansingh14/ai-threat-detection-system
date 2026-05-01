const required = ['MONGO_URI', 'JWT_SECRET'];

const config = {
    port: Number(process.env.PORT || 5000),
    mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/threat_db',
    jwtSecret: process.env.JWT_SECRET || 'change-me-in-env',
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    nodeEnv: process.env.NODE_ENV || 'development',
    loginWindowMs: Number(process.env.LOGIN_WINDOW_MS || 15 * 60 * 1000),
    loginMaxAttempts: Number(process.env.LOGIN_MAX_ATTEMPTS || 8)
};

const missingVars = required.filter((key) => !process.env[key]);

if (missingVars.length) {
    console.warn(`[CONFIG] Missing env vars: ${missingVars.join(', ')}. Using fallback defaults.`);
}

if (config.jwtSecret === 'change-me-in-env') {
    console.warn('[SECURITY] JWT_SECRET is using fallback value. Set a strong secret in production.');
}

module.exports = config;
