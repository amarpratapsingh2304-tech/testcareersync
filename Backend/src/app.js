const express = require('express');
const cookieParser = require('cookie-parser');
const app = express();
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        message: 'CareerSync backend is running'
    });
});
const cors = require('cors');
app.use(express.json());
app.use(cookieParser());

app.use(cors({
    origin: [
        'http://localhost:5173',
        'https://career-sync-three-phi.vercel.app',
        'https://career-sync-git-testing-amar-pratap-singhs-projects.vercel.app'
    ],
    credentials: true
}));


//all routes
const authRouter = require('./routes/auth.routes');
const interviewRouter = require('./routes/interview.routes');

// use routes
app.use('/api/auth', authRouter);
app.use('/api/interview', interviewRouter);
module.exports = app;
