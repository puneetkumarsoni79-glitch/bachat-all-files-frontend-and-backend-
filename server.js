const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB Connection String
const MONGO_URI = "mongodb+srv://puneetkumarsoni79_db_user:ozO9Qx2iGSQTfp1Q@cluster0.rnm4p14.mongodb.net/Bachat?retryWrites=true&w=majority";
const JWT_SECRET = "puneet_secret_786"; 

// Database Connection Logic
mongoose.connect(MONGO_URI)
    .then(() => console.log('✅ Bachat MongoDB Connected Successfully'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err));

// User Schema (Same as yours)
const UserSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    data: {
        income: { type: Number, default: 0 },
        goal: { type: Number, default: 0 },
        expenses: { type: Array, default: [] },
        reminders: { type: Array, default: [] }
    }
});

const User = mongoose.model('User', UserSchema);

// 1. Signup Route
app.post('/api/signup', async (req, res) => {
    try {
        const { email, password } = req.body;
        const exists = await User.findOne({ email });
        if (exists) return res.status(400).json({ error: "Email already exists!" });

        const hashedPassword = await bcrypt.hash(password, 10);
        await User.create({ email, password: hashedPassword });
        res.status(201).json({ message: "User Created Successfully" });
    } catch (e) { res.status(500).json({ error: "Signup Failed" }); }
});

// 2. Login Route
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ error: "Invalid Email or Password" });
        }

        const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '365d' });
        res.json({ token, userData: user.data });
    } catch (e) { res.status(500).json({ error: "Login Error" }); }
});

// 3. Fetch Data Route
app.get('/api/data', async (req, res) => {
    const token = req.headers.authorization;
    if (!token) return res.status(401).json({ error: "No Token Provided" });
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(decoded.id);
        res.json(user.data);
    } catch (e) { res.status(401).json({ error: "Token Invalid" }); }
});

// 4. Update Data Route
app.post('/api/update', async (req, res) => {
    const token = req.headers.authorization;
    if (!token) return res.status(401).json({ error: "No Token Provided" });
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        await User.findByIdAndUpdate(decoded.id, { data: req.body });
        res.json({ status: "Synced Successfully" });
    } catch (e) { res.status(401).json({ error: "Sync Failed" }); }
});

// SERVER PORT SETUP (Fix: Added Dynamic Port for Deployment)
const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Bachat Backend running on http://localhost:${PORT}`);
});