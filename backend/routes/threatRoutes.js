const express = require('express');
const router = express.Router();
const Threat = require('../models/threat');
const Blacklist = require('../models/Blacklist');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validateThreatPayload, requireFields } = require('../middleware/requestGuards');

const ALLOWED_STATUSES = ['active', 'investigating', 'resolved', 'false-positive'];

router.use(protect);

router.get('/blacklist', authorize('admin'), async (req, res) => {
    try {
        const blockedIps = await Blacklist.find().sort({ blockedAt: -1 });
        res.json(blockedIps);
    } catch (err) {
        console.error('Blacklist fetch error:', err);
        res.status(500).json({ message: 'Server Error: blacklist fetch failed.' });
    }
});

router.get('/', async (req, res) => {
    try {
        const {
            page = 1,
            limit = 100,
            status,
            level,
            type,
            ip
        } = req.query;

        const filters = {};
        if (status) filters.status = status;
        if (level) filters.level = level;
        if (type) filters.type = type;
        if (ip) filters.ip = ip;

        const safeLimit = Math.min(Math.max(Number(limit) || 100, 1), 500);
        const safePage = Math.max(Number(page) || 1, 1);
        const skip = (safePage - 1) * safeLimit;

        const [items, total] = await Promise.all([
            Threat.find(filters).sort({ timestamp: -1 }).skip(skip).limit(safeLimit),
            Threat.countDocuments(filters)
        ]);

        res.json({
            items,
            page: safePage,
            limit: safeLimit,
            total,
            pages: Math.ceil(total / safeLimit)
        });
    } catch (err) {
        res.status(500).json({ message: 'Server Error: ' + err.message });
    }
});

router.post('/', validateThreatPayload, async (req, res) => {
    try {
        const { ip, type, request_count, payload_size } = req.body;

        let score = 25;
        let level = 'Low';

        if (request_count > 100) {
            score += 40;
            level = 'High';
        }

        if (payload_size > 5000) {
            score += 30;
            level = level === 'High' ? 'Critical' : 'Medium';
        }

        const threat = new Threat({
            ip,
            type,
            level,
            request_count,
            payload_size,
            score: Math.min(score, 100),
            status: 'active',
            lastAction: 'New threat detected by AI engine.',
            lastUpdatedByRole: 'system',
            lastUpdatedAt: new Date()
        });

        const newThreat = await threat.save();
        req.io.emit('new-threat', newThreat);
        res.status(201).json(newThreat);
    } catch (err) {
        res.status(400).json({ message: 'Detection Engine Error: ' + err.message });
    }
});

router.post('/block', authorize('admin'), requireFields(['ip']), async (req, res) => {
    try {
        const { ip, reason } = req.body;

        const existing = await Blacklist.findOne({ ip });
        if (existing) {
            return res.status(400).json({ error: 'Ye IP pehle se blacklisted hai!' });
        }

        const newBlock = new Blacklist({ ip, reason });
        await newBlock.save();

        const updatedAt = new Date();
        await Threat.updateMany(
            { ip },
            {
                $set: {
                    status: 'resolved',
                    lastAction: 'Admin blocked this IP and completed review.',
                    lastUpdatedByRole: 'admin',
                    lastUpdatedAt: updatedAt
                }
            }
        );
        const updatedThreats = await Threat.find({ ip }).sort({ timestamp: -1 });

        console.log(`[SECURITY] IP Blocked by ${req.user.id}: ${ip}`);
        req.io.emit('blocklist-updated', { type: 'added', block: newBlock });
        if (updatedThreats.length) {
            req.io.emit('threat-bulk-updated', updatedThreats);
        }
        res.status(200).json({
            message: `IP ${ip} blocked successfully!`,
            block: newBlock
        });
    } catch (err) {
        console.error('Blocking error:', err);
        res.status(500).json({ error: 'Server Error: IP block nahi ho payi.' });
    }
});

router.delete('/block/:id', authorize('admin'), async (req, res) => {
    try {
        const removedBlock = await Blacklist.findByIdAndDelete(req.params.id);

        if (!removedBlock) {
            return res.status(404).json({ message: 'Blocked IP entry not found.' });
        }

        req.io.emit('blocklist-updated', { type: 'removed', blockId: removedBlock._id.toString() });
        res.status(200).json({ message: `IP ${removedBlock.ip} unblocked successfully!` });
    } catch (err) {
        console.error('Unblock error:', err);
        res.status(500).json({ message: 'Server Error: unblock failed.' });
    }
});

router.patch('/:id/status', requireFields(['status']), async (req, res) => {
    try {
        const { status } = req.body;
        const role = req.user?.role || 'viewer';

        if (!ALLOWED_STATUSES.includes(status)) {
            return res.status(400).json({ message: 'Invalid status value.' });
        }

        const threat = await Threat.findById(req.params.id);
        if (!threat) {
            return res.status(404).json({ message: 'Threat not found.' });
        }

        if (role !== 'admin' && status !== 'investigating') {
            return res.status(403).json({ message: 'Viewer can only send incidents for admin review.' });
        }

        const actionMessage = role === 'admin'
            ? `Admin updated status to ${status}.`
            : 'Viewer sent incident for admin review.';

        threat.status = status;
        threat.lastAction = actionMessage;
        threat.lastUpdatedByRole = role;
        threat.lastUpdatedAt = new Date();

        const updatedThreat = await threat.save();
        req.io.emit('threat-status-updated', updatedThreat);
        res.status(200).json(updatedThreat);
    } catch (err) {
        console.error('Status update error:', err);
        res.status(500).json({ message: 'Server Error: status update failed.' });
    }
});

module.exports = router;
