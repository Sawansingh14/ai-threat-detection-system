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
const io = new Server(server, {
    cors: { origin: config.corsOrigin }
});

app.use(cors({ origin: config.corsOrigin }));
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

io.on('connection', () => {
    console.log('A user connected to SOC Monitor');
});

app.use('/api/auth', authRoutes);
app.use('/api/threats', threatRoutes);
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        env: config.nodeEnv,
        uptimeSeconds: Math.round(process.uptime()),
        timestamp: new Date().toISOString()
    });
});

mongoose.connect(config.mongoUri).then(() => {
    console.log('[DATABASE] Connected Successfully');
    server.listen(config.port, () => console.log(`Server running on port ${config.port}`));
}).catch((err) => {
    console.error('DB Connection Error:', err);
});
