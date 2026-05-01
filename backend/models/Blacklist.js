const mongoose = require('mongoose');

const BlacklistSchema = new mongoose.Schema({
    ip: { type: String, required: true, unique: true },
    reason: { type: String },
    blockedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Blacklist || mongoose.model('Blacklist', BlacklistSchema);
