// server.js
require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const nodemailer = require('nodemailer');

const app = express();
app.use(cors());
app.use(express.json());

// 1. Connect to Neon
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// 2. Route: Handle ESP32 Scan
app.get('/scan', async (req, res) => {
  const { id, classId } = req.query; // ESP32 sends ?id=...&classId=...

  try {
    // Check if student exists
    const studentRes = await pool.query('SELECT * FROM students WHERE id = $1', [id]);
    
    if (studentRes.rows.length === 0) {
      return res.status(404).send("Unknown ID");
    }

    // Insert Attendance
    await pool.query(
      'INSERT INTO attendance (student_id, class_id, status) VALUES ($1, $2, $3)',
      [id, classId, 'Present']
    );

    res.send("Success: Recorded");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// 3. Route: Get Data for Website
app.get('/attendance', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT a.timestamp, s.name, s.id, a.status 
      FROM attendance a
      JOIN students s ON a.student_id = s.id
      ORDER BY a.timestamp DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Route: AI Email Trigger
app.post('/notify', async (req, res) => {
    // Logic: Find students NOT in the attendance table for today
    // Use 'nodemailer' to send emails here
    res.send("Emails sent (simulation)");
});

// Start Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));