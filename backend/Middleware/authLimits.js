const { createHash } = require('node:crypto');
const { isIP } = require('node:net');
const mongoose = require('mongoose');

const hour = 60 * 60 * 1000;
const counters = mongoose.model('AuthLimit', new mongoose.Schema({
    _id: String,
    count: Number,
    expiresAt: { type: Date, expires: 0 }
}));

async function take(key, limit, window, res) {
    const now = Date.now();
    const end = (Math.floor(now / window) + 1) * window;
    const id = createHash('sha256').update(JSON.stringify([key, end])).digest('hex');
    const counter = await counters.findOneAndUpdate(
        { _id: id },
        { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(end) } },
        { upsert: true, new: true }
    );
    if (counter.count <= limit) return true;
    res.set('Retry-After', String(Math.ceil((end - now) / 1000)));
    res.status(429).json({ success: false, message: 'Too many attempts. Please try again later.' });
    return false;
}

function limitAuth(action, perIp, minutes = 15) {
    return async (req, res, next) => {
        const forwarded = req.get('x-vercel-forwarded-for');
        const ip = process.env.VERCEL && isIP(forwarded || '') ? forwarded : req.ip;
        if (await take([action, 'ip', ip], perIp, minutes * 60 * 1000, res)) next();
    };
}

module.exports = { take, limitAuth, hour };
