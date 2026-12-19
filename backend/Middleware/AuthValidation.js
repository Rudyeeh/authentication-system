const Joi = require('joi');

const email = Joi.string().trim().email().max(254).required();
const schemas = {
    code: Joi.object({ email }).required(),
    signup: Joi.object({
        email,
        username: Joi.string().trim().min(3).max(15).required(),
        password: Joi.string().min(8).max(64).custom((value, helpers) =>
            Buffer.byteLength(value) <= 72 ? value : helpers.error('string.max', { limit: 72 })
        ).required(),
        challengeId: Joi.string().hex().length(48).required(),
        code: Joi.string().pattern(/^\d{6}$/).required()
    }).required(),
    login: Joi.object({
        identifier: Joi.string().trim().max(254).required(),
        password: Joi.string().min(4).max(72).required()
    }).required(),
    google: Joi.object({ credential: Joi.string().max(6000).required() }).required()
};

function validate(action) {
    return (req, res, next) => {
        const { error, value } = schemas[action].validate(req.body);
        if (error) return res.status(400).json({ success: false, message: error.details[0].message });
        req.body = value;
        next();
    };
}

module.exports = validate;
