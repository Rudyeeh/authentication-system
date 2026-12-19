require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./Models/db');
const authRouter = require('./Routes/AuthRouter');
const productRouter = require('./Routes/ProductRouter');

const app = express();
app.disable('x-powered-by');
const origins = (process.env.APP_ORIGINS || 'http://localhost:3000,https://rudyeeh.github.io,https://authentication-system-ui.vercel.app')
    .split(',').map(origin => origin.trim());
app.use(cors({ origin: origins }));
app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    next();
});
app.use(express.json({ limit: '12kb' }));
app.use('/auth', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});
app.use(['/auth', '/products'], async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch {
        res.status(503).json({ success: false, message: 'Service temporarily unavailable.' });
    }
});
app.use('/auth', authRouter);
app.use('/products', productRouter);
app.get('/ping', (req, res) => res.send('pong'));
app.use((error, req, res, next) => {
    const status = [400, 413].includes(error.status) ? error.status : 503;
    res.status(status).json({
        success: false,
        message: status === 503 ? 'Service temporarily unavailable.' : 'Invalid request body.'
    });
});

module.exports = app;
if (require.main === module && !process.env.VERCEL) {
    app.listen(process.env.PORT || 8080);
}
