// server.js

const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

// --- 1. Database Connection ---
mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err));


// --- 2. Middleware ---
app.use(bodyParser.json()); // To parse JSON bodies
app.use(express.static(path.join(__dirname, 'public'))); // Serve static files (HTML, CSS, JS)


// --- 3. Database Schemas/Models ---

// User Schema (for Sign Up/Sign In)
const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    fullName: { type: String }
});

// Pre-save hook to hash password before saving a new user
userSchema.pre('save', async function(next) {
    if (this.isModified('password')) {
        this.password = await bcrypt.hash(this.password, 10);
    }
    next();
});

const User = mongoose.model('User', userSchema);


// Submission Schema (for Contact Form)
const submissionSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    car: { type: String },
    message: { type: String },
    submittedAt: { type: Date, default: Date.now }
});

const Submission = mongoose.model('Submission', submissionSchema);


// --- 4. API Routes (Backend Endpoints) ---

// a) SIGN UP Route
app.post('/api/auth/signup', async (req, res) => {
    try {
        const { email, password, fullName } = req.body;
        
        // Basic validation
        if (!email || !password || !fullName) {
            return res.status(400).json({ message: 'All fields are required.' });
        }

        const newUser = new User({ email, password, fullName });
        await newUser.save();
        
        // Return success, but DON'T return the password
        res.status(201).json({ 
            message: 'User registered successfully',
            user: { id: newUser._id, email: newUser.email, fullName: newUser.fullName }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'Email already exists.' });
        }
        res.status(500).json({ message: 'Server error during registration.', error: error.message });
    }
});


// b) SIGN IN Route
app.post('/api/auth/signin', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials (User not found).' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials (Password mismatch).' });
        }

        // Authentication successful
        res.status(200).json({ 
            message: 'Login successful', 
            // Send back the email to be stored in sessionStorage
            email: user.email 
        });

    } catch (error) {
        res.status(500).json({ message: 'Server error during login.' });
    }
});


// c) CONTACT FORM SUBMISSION Route
app.post('/api/submit-request', async (req, res) => {
    try {
        const { name, email, phone, car, message } = req.body;

        // Basic validation
        if (!name || !email || !phone) {
            return res.status(400).json({ message: 'Name, email, and phone are required.' });
        }

        const newSubmission = new Submission({ name, email, phone, car, message });
        await newSubmission.save();

        res.status(201).json({ message: 'Request submitted successfully!' });

    } catch (error) {
        res.status(500).json({ message: 'Failed to submit request.', error: error.message });
    }
});


// --- 5. Start Server ---
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});