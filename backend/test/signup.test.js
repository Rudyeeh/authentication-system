const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const User = require('../Models/user');
const { sendSignupCode, signup } = require('../Controllers/AuthController');

test('signup requires a matching, single-use email code before creating a user', async context => {
    context.mock.method(mongoose.model('AuthLimit'), 'findOneAndUpdate', async () => ({ count: 1 }));
    const challenges = mongoose.model('SignupChallenge');
    let pending;
    let deliveredCode;
    let users = 0;
    context.mock.method(challenges, 'create', async challenge => { pending = { ...challenge, attempts: 0 }; });
    context.mock.method(challenges, 'findOneAndUpdate', async query => {
        if (pending?._id !== query._id || pending.email !== query.email || pending.attempts >= query.attempts.$lt) return null;
        pending.attempts++;
        return pending;
    });
    context.mock.method(challenges, 'findOneAndDelete', async query => {
        if (pending?.digest !== query.digest) return null;
        const found = pending;
        pending = null;
        return found;
    });
    context.mock.method(User, 'init', async () => {});
    context.mock.method(User, 'create', async () => { users++; });
    context.mock.method(globalThis, 'fetch', async (url, options) => {
        deliveredCode = JSON.parse(options.body).text.match(/\d{6}/)[0];
        return { ok: true };
    });

    const config = { OTP_SECRET: 'test-only', RESEND_API_KEY: 'test-only', OTP_FROM_EMAIL: 'demo@example.com' };
    const previous = Object.fromEntries(Object.keys(config).map(key => [key, process.env[key]]));
    context.after(() => {
        for (const [key, value] of Object.entries(previous)) {
            if (value === undefined) delete process.env[key];
            else process.env[key] = value;
        }
    });
    Object.assign(process.env, config);
    function response() {
        return {
            statusCode: 200,
            status(statusCode) { this.statusCode = statusCode; return this; },
            json(body) { this.body = body; return this; }
        };
    }

    const email = 'visitor@example.com';
    const sent = response();
    await sendSignupCode({ body: { email } }, sent);
    const details = {
        email, challengeId: sent.body.challengeId, username: 'visitor', password: 'sample-pass'
    };
    const wrongCode = deliveredCode === '000000' ? '111111' : '000000';
    const rejected = response();
    await signup({ body: { ...details, code: wrongCode } }, rejected);
    assert.equal(rejected.statusCode, 400);
    assert.equal(users, 0);

    const verified = response();
    await signup({ body: { ...details, code: deliveredCode } }, verified);
    assert.equal(verified.statusCode, 201);
    const replay = response();
    await signup({ body: { ...details, code: deliveredCode } }, replay);
    assert.equal(replay.statusCode, 400);
    assert.equal(users, 1);
});
