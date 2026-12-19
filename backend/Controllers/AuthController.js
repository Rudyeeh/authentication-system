const bcrypt = require('bcrypt');
const { createHmac, randomBytes, randomInt } = require('node:crypto');
const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../Models/user');
const { take, hour } = require('../Middleware/authLimits');

const googleClient = new OAuth2Client();
const challenges = mongoose.model('SignupChallenge', new mongoose.Schema({
    _id: String,
    email: String,
    digest: String,
    attempts: { type: Number, default: 0 },
    expiresAt: { type: Date, expires: 0 }
}));
const expiryMinutes = 10;

function reply(res, status, message) {
    return res.status(status).json({ success: status < 400, message });
}

function otpDigest(id, code) {
    return createHmac('sha256', process.env.OTP_SECRET || process.env.JWT_SECRET)
        .update(`signup:${id}:${code}`).digest('hex');
}

function session(res, user) {
    const jwtToken = jwt.sign({ userId: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '1h' });
    return res.json({ success: true, jwtToken, name: user.username, email: user.email });
}

async function sendSignupCode(req, res) {
    if (!process.env.RESEND_API_KEY || !process.env.OTP_FROM_EMAIL) {
        return reply(res, 503, 'Email sign-up is temporarily unavailable.');
    }
    const email = req.body.email.trim().toLowerCase();
    const inbox = email.replace(/^(.*?)@(gmail|googlemail)\.com$/, (_, name) =>
        `${name.split('+')[0].replace(/\./g, '')}@gmail.com`);
    if (!await take(['otp', inbox], 1, hour, res)) return;
    if (!await take(['otp', 'total'], 3, 24 * hour, res)) return;

    const id = randomBytes(24).toString('hex');
    const code = String(randomInt(1000000)).padStart(6, '0');
    await challenges.create({
        _id: id,
        email,
        digest: otpDigest(id, code),
        expiresAt: new Date(Date.now() + expiryMinutes * 60 * 1000)
    });
    try {
        const response = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                from: process.env.OTP_FROM_EMAIL,
                to: [email],
                subject: 'Your account verification code',
                text: `Your verification code is ${code}. It expires in ${expiryMinutes} minutes.`
            }),
            signal: AbortSignal.timeout(5000)
        });
        if (!response.ok) throw new Error('Email provider rejected the request');
    } catch {
        await challenges.deleteOne({ _id: id });
        return reply(res, 503, 'Could not send the code. Please try again later.');
    }
    return res.json({ success: true, challengeId: id });
}

async function signup(req, res) {
    const { challengeId, code, username, password } = req.body;
    const email = req.body.email.toLowerCase();
    const attempt = await challenges.findOneAndUpdate({
        _id: challengeId, email, attempts: { $lt: 3 }, expiresAt: { $gt: new Date() }
    }, { $inc: { attempts: 1 } });
    if (!attempt) return reply(res, 400, 'Invalid, expired, or exhausted code.');
    const challenge = await challenges.findOneAndDelete({
        _id: challengeId,
        email,
        digest: otpDigest(challengeId, code),
        expiresAt: { $gt: new Date() }
    });
    if (!challenge) return reply(res, 400, 'Invalid or expired code.');

    try {
        await User.init();
        if (!await take(['accounts', 'total'], 1, 24 * hour, res)) return;
        await User.create({ username, email, password: await bcrypt.hash(password, 12), emailVerifiedAt: new Date() });
    } catch (error) {
        if (error.code === 11000) return reply(res, 409, 'That username or email is already in use.');
        throw error;
    }
    return reply(res, 201, 'Account created. You can now log in.');
}

async function login(req, res) {
    const { identifier, password } = req.body;
    if (!await take(['login', identifier.toLowerCase()], 3, hour, res)) return;
    const user = await User.findOne({
        $or: [{ username: identifier }, { email: { $in: [identifier, identifier.toLowerCase()] } }]
    }).select('+password');
    if (!user?.password || !await bcrypt.compare(password, user.password)) {
        return reply(res, 401, 'Invalid username, email, or password.');
    }
    return session(res, user);
}

async function googleLogin(req, res) {
    const audience = process.env.GOOGLE_CLIENT_ID;
    if (!audience) return reply(res, 503, 'Google sign-in is temporarily unavailable.');
    let profile;
    try {
        const ticket = await googleClient.verifyIdToken({ idToken: req.body.credential, audience });
        profile = ticket.getPayload();
    } catch {
        return reply(res, 401, 'Google could not verify this sign-in.');
    }
    if (!profile?.sub || !profile.email || profile.email_verified !== true) {
        return reply(res, 401, 'Google could not verify this email.');
    }
    const existing = await User.findOne({ googleSubject: profile.sub });
    if (existing) return session(res, existing);
    const email = profile.email.toLowerCase();
    if (!email.endsWith('@gmail.com') && !profile.hd) {
        return reply(res, 403, 'Use a Gmail or Google Workspace account.');
    }
    if (!await take(['accounts', 'total'], 1, 24 * hour, res)) return;
    try {
        await User.init();
        const user = await User.create({
            username: `user-${randomBytes(5).toString('hex')}`,
            email,
            googleSubject: profile.sub,
            emailVerifiedAt: new Date()
        });
        return session(res, user);
    } catch (error) {
        if (error.code !== 11000) throw error;
        const concurrent = await User.findOne({ googleSubject: profile.sub });
        if (concurrent) return session(res, concurrent);
        return reply(res, 409, 'This email is already registered. Use your existing sign-in method.');
    }
}

function logout(req, res) {
    return reply(res, 200, 'Logout successful');
}

module.exports = { signup, sendSignupCode, login, googleLogin, logout };
