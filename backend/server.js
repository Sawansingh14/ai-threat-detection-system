require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const config = require('./config');

const authRoutes = require('./routes/authRoutes');
const threatRoutes = require('./routes/threatRoutes');

const app = express();
const server = http.createServer(app);

// Render automatically sets a PORT env variable. 
// We must use it, otherwise the server will crash.
const PORT = process.env.PORT || config.port || 5000;

const io = new Server(server, {
    cors: { origin: config.corsOrigin || "*" }
});

app.use(cors({ origin: config.corsOrigin || "*" }));
app.use(express.json());

app.use((req, res, next) => {
    const startedAt = Date.now();
    res.on('finish', () => {
        const durationMs = Date.now() - startedAt;
        console.log(`[HTTP] ${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs}ms`);
    });
    next();
});

app.use((req, res, next) => {
    req.io = io;
    next();
});

io.on('connection', (socket) => {
    console.log('A user connected to SOC Monitor');
});

app.use('/api/auth', authRoutes);
app.use('/api/threats', threatRoutes);

app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        env: config.nodeEnv || 'production',
        uptimeSeconds: Math.round(process.uptime()),
        timestamp: new Date().toISOString()
    });
});

// Database connection with error handling for deployment
mongoose.connect(config.mongoUri)
    .then(() => {
        console.log('[DATABASE] Connected Successfully');
        // '0.0.0.0' tells the server to listen on all available network interfaces
        server.listen(PORT, '0.0.0.0', () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error('DB Connection Error:', err.message);
        // If DB fails, we exit so Render knows the deployment failed
        process.exit(1); 
    });
