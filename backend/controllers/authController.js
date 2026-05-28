const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register a new user (Hospital, NGO, Admin)
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    const { email, password, role, name, address, latitude, longitude, contact_number, specialization } = req.body;

    if (!email || !password || !role || !name || !address || !latitude || !longitude) {
        return res.status(400).json({ message: 'Please provide all required fields' });
    }

    try {
        // Check if user exists
        const userExists = await db.query('SELECT id FROM users WHERE email = $1', [email]);
        if (userExists.rows.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Transaction
        await db.query('BEGIN');
        const userInsert = await db.query(
            'INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING id, email, role',
            [email, hashedPassword, role]
        );
        const user = userInsert.rows[0];

        if (role === 'hospital') {
            await db.query(
                'INSERT INTO hospitals (user_id, name, address, latitude, longitude, contact_number) VALUES ($1, $2, $3, $4, $5, $6)',
                [user.id, name, address, latitude, longitude, contact_number]
            );
        } else if (role === 'ngo') {
            await db.query(
                'INSERT INTO ngos (user_id, name, address, latitude, longitude, contact_number, specialization) VALUES ($1, $2, $3, $4, $5, $6, $7)',
                [user.id, name, address, latitude, longitude, contact_number, specialization]
            );
        }

        await db.query('COMMIT');

        res.status(201).json({
            id: user.id,
            email: user.email,
            role: user.role,
            token: generateToken(user.id, user.role),
        });
    } catch (error) {
        await db.query('ROLLBACK');
        console.error(error);
        res.status(500).json({ message: 'Server error during registration' });
    }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        const userResult = await db.query('SELECT * FROM users WHERE email = $1', [email]);

        if (userResult.rows.length === 0) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const user = userResult.rows[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);

        if (isMatch) {
            // Fetch profile data based on role
            let profileId = null;
            if (user.role === 'hospital') {
                const h = await db.query('SELECT id FROM hospitals WHERE user_id = $1', [user.id]);
                if (h.rows.length > 0) profileId = h.rows[0].id;
            } else if (user.role === 'ngo') {
                const n = await db.query('SELECT id FROM ngos WHERE user_id = $1', [user.id]);
                if (n.rows.length > 0) profileId = n.rows[0].id;
            }

            res.json({
                id: user.id,
                email: user.email,
                role: user.role,
                profileId,
                token: generateToken(user.id, user.role),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during login' });
    }
};

// @desc    Get current user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res) => {
    try {
        const userResult = await db.query('SELECT id, email, role FROM users WHERE id = $1', [req.user.id]);
        if (userResult.rows.length === 0) return res.status(404).json({ message: 'User not found' });

        const user = userResult.rows[0];
        let profileData = {};

        if (user.role === 'hospital') {
            const h = await db.query('SELECT * FROM hospitals WHERE user_id = $1', [user.id]);
            if (h.rows.length > 0) profileData = h.rows[0];
        } else if (user.role === 'ngo') {
            const n = await db.query('SELECT * FROM ngos WHERE user_id = $1', [user.id]);
            if (n.rows.length > 0) profileData = n.rows[0];
        }

        res.json({ user, profile: profileData });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get all registered NGOs
// @route   GET /api/auth/ngos
// @access  Public
const getAllNgos = async (req, res) => {
    try {
        const result = await db.query('SELECT id, name, address, contact_number, specialization FROM ngos ORDER BY name ASC');
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error fetching NGOs' });
    }
};

module.exports = { registerUser, loginUser, getUserProfile, getAllNgos };
