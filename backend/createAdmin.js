const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
const adminEmail = ADMIN_EMAIL ? ADMIN_EMAIL.trim().toLowerCase() : '';

if (!adminEmail || !ADMIN_PASSWORD || !ADMIN_PASSWORD.trim()) {
  throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before creating an admin');
}

if (!process.env.DB_HOST || !process.env.DB_USER || !process.env.DB_NAME) {
  throw new Error('Set the MySQL connection values in backend/.env before creating an admin');
}

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

async function createAdmin() {
  try {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    const [existingUsers] = await db.execute(
      'SELECT id FROM stu WHERE email=?',
      [adminEmail]
    );

    if (existingUsers.length > 0) {
      await db.execute(
        "UPDATE stu SET password=?, role='admin' WHERE id=?",
        [passwordHash, existingUsers[0].id]
      );
      console.log(`Administrator account updated for ${adminEmail}`);
    } else {
      await db.execute(
        "INSERT INTO stu(name,email,password,role) VALUES(?,?,?,'admin')",
        ['Administrator', adminEmail, passwordHash]
      );
      console.log(`Administrator account created for ${adminEmail}`);
    }
  } finally {
    await db.end();
  }
}

createAdmin().catch((error) => {
  console.error('Unable to create administrator:', error);
  process.exitCode = 1;
});
