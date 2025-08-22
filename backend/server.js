const express = require('express');
const bcrypt = require('bcrypt');
const cors = require('cors');
const { pool, initDB } = require('./database');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
initDB();

// Registration endpoint
app.post('/register', async (req, res) => {
try {
    const { firstName, lastName, dob, email, password } = req.body;
    
    // Check if user exists
    const [existingUser] = await pool.query(
      'SELECT * FROM users WHERE email = ?', [email]
    );
    
    if (existingUser.length > 0) {
    return res.status(400).json({ error: 'Email already registered' });
    }
    
    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    // Insert user
    await pool.query(
    'INSERT INTO users (first_name, last_name, date_of_birth, email, password) VALUES (?, ?, ?, ?, ?)',
    [firstName, lastName, dob, email, hashedPassword]
    );
    
    res.status(201).json({ message: 'User registered successfully' });
} catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
}
});

// Login endpoint
app.post('/login', async (req, res) => {
try {
    const { email, password } = req.body;
    
    // Find user
    const [users] = await pool.query(
      'SELECT * FROM users WHERE email = ?', [email]
    );
    
    if (users.length === 0) {
    return res.status(401).json({ error: 'Invalid email or password' });
    }
    
    const user = users[0];
    
    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
    return res.status(401).json({ error: 'Invalid email or password' });
    }
    
    res.status(200).json({ message: 'Login successful' });
} catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
}
});

app.listen(PORT, () => {
console.log(`Server running on port ${PORT}`);
});