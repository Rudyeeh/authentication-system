const mongoose = require('mongoose');

let connection;

function connectDB() {
    if (mongoose.connection.readyState === 1) return Promise.resolve();
    if (!connection) {
        connection = mongoose.connect(process.env.MONGO_CONN, {
            serverSelectionTimeoutMS: 5000
        }).finally(() => { connection = undefined; });
    }
    return connection;
}

module.exports = connectDB;
