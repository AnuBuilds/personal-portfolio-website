const express = require('express');
const router = express.Router();
const pool = require('../config/db');

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// POST contact form
router.post('/', async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Invalid email address' });
    }
    if (message.trim().length < 10) {
      return res.status(400).json({ error: 'Message too short' });
    }

    const result = await pool.query(
      `INSERT INTO messages (name, email, message)
       VALUES ($1, $2, $3) RETURNING id, created_at`,
      [name.trim(), email.trim().toLowerCase(), message.trim()]
    );

    console.log(`New message from ${name}`);
    res.status(201).json({ success: true, id: result.rows[0].id });

  } catch (err) {
    console.error('POST /api/contact error:', err.message);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// GET all messages
router.get('/messages', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM messages ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

module.exports = router;