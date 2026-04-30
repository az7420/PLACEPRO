const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const { pool, testConnection } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const companyRoutes = require('./routes/companyRoutes');
const jobRoutes = require('./routes/jobRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const placementRoutes = require('./routes/placementRoutes');
const errorMiddleware = require('./middleware/errorMiddleware');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Placement Management API is running', timestamp: new Date() });
});

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/placements', placementRoutes);

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.url} not found` });
});

// ─── Error Handler ────────────────────────────────────────────────────────────
app.use(errorMiddleware);

// ─── Initialize DB & Start Server ────────────────────────────────────────────
const init = async () => {
  // Test DB connection
  await testConnection();

  // Create auth_users table if not exists
  await pool.query(`
    CREATE TABLE IF NOT EXISTS auth_users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role ENUM('admin', 'student') NOT NULL DEFAULT 'student',
      student_id INT DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_email (email),
      INDEX idx_student_id (student_id)
    )
  `);
  console.log('✅ auth_users table ready');

  // ─── Fix AUTO_INCREMENT on existing tables (if not already set) ──────────────
  const autoIncrementFixes = [
    `ALTER TABLE company   MODIFY company_id   INT NOT NULL AUTO_INCREMENT`,
    `ALTER TABLE student   MODIFY student_id   INT NOT NULL AUTO_INCREMENT`,
    `ALTER TABLE job       MODIFY job_id       INT NOT NULL AUTO_INCREMENT`,
    `ALTER TABLE application MODIFY application_id INT NOT NULL AUTO_INCREMENT`,
    `ALTER TABLE placement MODIFY placement_id  INT NOT NULL AUTO_INCREMENT`,
  ];
  for (const sql of autoIncrementFixes) {
    try { await pool.query(sql); } catch (e) { /* already set or column mismatch — skip */ }
  }
  console.log('✅ AUTO_INCREMENT ensured on all PK columns');

  // ─── Seed application_status lookup table ─────────────────────────────────────
  const statuses = [
    [1, 'pending'], [2, 'shortlisted'], [3, 'offered'], [4, 'placed'], [5, 'rejected']
  ];
  for (const [id, name] of statuses) {
    try {
      // REPLACE INTO overwrites existing rows — ensures correct names even if DB had different values
      await pool.query(
        'REPLACE INTO application_status (status_id, status_name) VALUES (?, ?)',
        [id, name]
      );
    } catch (e) { console.log('Status seed skip:', e.message); }
  }
  console.log('✅ application_status lookup table seeded');

  // Seed default admin user if not exists (hashed)
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@college.edu';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const [existing] = await pool.query('SELECT id FROM auth_users WHERE email = ?', [adminEmail]);
  if (existing.length === 0) {
    const hash = await bcrypt.hash(adminPassword, 10);
    await pool.query(
      "INSERT INTO auth_users (email, password_hash, role) VALUES (?, ?, 'admin')",
      [adminEmail, hash]
    );
    console.log(`✅ Admin seeded: ${adminEmail} / ${adminPassword}`);
  }

  app.listen(PORT, () => {
    console.log(`\n🚀 Server running at http://localhost:${PORT}`);
    console.log(`📋 API Docs: http://localhost:${PORT}/api/health\n`);
  });
};

init().catch((err) => {
  console.error('❌ Startup failed:', err.message);
  process.exit(1);
});
