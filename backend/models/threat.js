const mongoose = require('mongoose');

const threatSchema = new mongoose.Schema({
    ip: { type: String, required: true },
    type: { type: String, required: true },
    level: { type: String, required: true },
    score: { type: Number, default: 0 },
    // Synopsis Requirement: Ye fields zaroori hain detection ke liye
    request_count: { type: Number, default: 0 }, 
    payload_size: { type: Number, default: 0 },
    status: {
        type: String,
        enum: ['active', 'investigating', 'resolved', 'false-positive'],
        default: 'active'
    },
    lastAction: { type: String, default: 'Detected by AI engine.' },
    lastUpdatedByRole: { type: String, default: 'system' },
    lastUpdatedAt: { type: Date, default: Date.now },
    timestamp: { type: Date, default: Date.now }
});

threatSchema.index({ timestamp: -1 });
threatSchema.index({ status: 1, level: 1 });
threatSchema.index({ ip: 1, timestamp: -1 });

module.exports = mongoose.models.Threat || mongoose.model('Threat', threatSchema);
