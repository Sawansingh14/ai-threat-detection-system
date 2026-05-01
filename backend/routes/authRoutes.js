const express = require('express');
const router = express.Router();
const User = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { loginRateLimit, requireFields } = require('../middleware/requestGuards');

router.post('/login', loginRateLimit(config.loginWindowMs, config.loginMaxAttempts), requireFields(['username', 'password']), async (req, res) => {
    try {
        const { username, password, requestedRole } = req.body;

        const user = await User.findOne({ username });

        if (!user) {
            return res.status(401).json({ message: 'Invalid Credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid Credentials' });
        }

        const role = user.role || 'viewer';

        if (requestedRole && requestedRole !== role) {
            return res.status(403).json({
                message: `This account is registered as ${role}. Please choose the correct role.`
            });
        }

        const token = jwt.sign(
            { id: user._id, role },
            config.jwtSecret,
            { expiresIn: '1h' }
        );

        res.json({ token, role });
    } catch (error) {
        console.error('Server Error during login:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

module.exports = router;
