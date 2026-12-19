const mongoose = require('mongoose');
const schema = mongoose.Schema;

const userSchema = new schema({
    username: {
        type: String,
        required: true,
        unique: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        select: false
    },
    googleSubject: { type: String, unique: true, sparse: true, select: false },
    emailVerifiedAt: Date
});
const UserModel = mongoose.model('users', userSchema);
module.exports = UserModel;
