const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const mysql = require('mysql2/promise');
const migrationsDirectory = path.join(__dirname, 'migrations');
const databaseName = process.env.DB_NAME;

if (databaseName !== 'student') {
  throw new Error('DB_NAME must be student to run these migrations');
}

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: databaseName,
  connectionLimit: 5
});

function migrationStatements(sql, filename) {
  const contents = sql.trim();
  if (!/^USE\s+student\s*;/i.test(contents)) {
    throw new Error(`${filename} must start with USE student;`);
  }

  return contents
    .replace(/^USE\s+student\s*;/i, '')
    .split(';')
    .map((statement) => statement.trim())
    .filter(Boolean);
}

async function alreadyAddedColumn(connection, statement) {
  const match = statement.match(
    /^\s*ALTER\s+TABLE\s+`?([a-z0-9_]+)`?\s+ADD(?:\s+COLUMN)?\s+`?([a-z0-9_]+)`?/i
  );
  if (!match) {
    return false;
  }

  const [columns] = await connection.execute(
    `SELECT 1 FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA=? AND TABLE_NAME=? AND COLUMN_NAME=?`,
    [databaseName, match[1], match[2]]
  );
  return columns.length > 0;
}

async function alreadyAddedIndex(connection, statement) {
  const alterMatch = statement.match(
    /^\s*ALTER\s+TABLE\s+`?([a-z0-9_]+)`?\s+ADD\s+(?:UNIQUE\s+)?INDEX\s+`?([a-z0-9_]+)`?/i
  );
  const createMatch = statement.match(
    /^\s*CREATE\s+(?:UNIQUE\s+)?INDEX\s+`?([a-z0-9_]+)`?\s+ON\s+`?([a-z0-9_]+)`?/i
  );
  const tableName = alterMatch ? alterMatch[1] : createMatch && createMatch[2];
  const indexName = alterMatch ? alterMatch[2] : createMatch && createMatch[1];
  if (!tableName || !indexName) {
    return false;
  }

  const [indexes] = await connection.execute(
    `SELECT 1 FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA=? AND TABLE_NAME=? AND INDEX_NAME=?`,
    [databaseName, tableName, indexName]
  );
  return indexes.length > 0;
}

async function executeMigrationStatement(connection, statement) {
  try {
    await connection.query(statement);
  } catch (error) {
    if (error.code === 'ER_DUP_FIELDNAME' && await alreadyAddedColumn(connection, statement)) {
      return;
    }
    if (error.code === 'ER_DUP_KEYNAME' && await alreadyAddedIndex(connection, statement)) {
      return;
    }
    throw error;
  }
}

async function applyMigration(connection, filename) {
  const sql = fs.readFileSync(path.join(migrationsDirectory, filename), 'utf8');
  await connection.query('USE `student`');

  for (const statement of migrationStatements(sql, filename)) {
    await executeMigrationStatement(connection, statement);
  }

  await connection.execute(
    `INSERT INTO schema_migrations (migration_name) VALUES (?)
     ON DUPLICATE KEY UPDATE migration_name=VALUES(migration_name)`,
    [filename]
  );
  console.log(`Applied ${filename}`);
}

async function migrate() {
  const connection = await db.getConnection();
  try {
    const migrations = fs.readdirSync(migrationsDirectory)
      .filter((filename) => /^\d+_.+\.sql$/i.test(filename))
      .sort();
    if (migrations.length === 0 || !migrations[0].startsWith('000_')) {
      throw new Error('A numbered 000_ migration is required to initialize migration tracking');
    }

    const [trackingTable] = await connection.execute(
      `SELECT 1 FROM information_schema.TABLES
       WHERE TABLE_SCHEMA=? AND TABLE_NAME='schema_migrations'`,
      [databaseName]
    );

    if (trackingTable.length === 0) {
      await applyMigration(connection, migrations[0]);
    } else {
      const [initialMigration] = await connection.execute(
        'SELECT 1 FROM schema_migrations WHERE migration_name=?',
        [migrations[0]]
      );
      if (initialMigration.length === 0) {
        await applyMigration(connection, migrations[0]);
      } else {
        console.log(`Skipped ${migrations[0]} (already applied)`);
      }
    }

    for (const filename of migrations.slice(1)) {
      const [rows] = await connection.execute(
        'SELECT 1 FROM schema_migrations WHERE migration_name=?',
        [filename]
      );
      if (rows.length === 0) {
        await applyMigration(connection, filename);
      } else {
        console.log(`Skipped ${filename} (already applied)`);
      }
    }
  } finally {
    connection.release();
    await db.end();
  }
}

migrate().catch((error) => {
  console.error('Migration failed:', error);
  process.exitCode = 1;
});
