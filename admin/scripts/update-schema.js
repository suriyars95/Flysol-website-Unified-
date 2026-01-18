const mysql = require('mysql2/promise');

async function updateSchema() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'flysol_cms'
    });

    try {
        console.log('--- Updating Schema: Adding status column ---');

        await connection.query('ALTER TABLE services ADD COLUMN IF NOT EXISTS status ENUM("active", "inactive") DEFAULT "active";');
        await connection.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS status ENUM("active", "inactive") DEFAULT "active";');
        await connection.query('ALTER TABLE cards ADD COLUMN IF NOT EXISTS status ENUM("active", "inactive") DEFAULT "active";');

        console.log('Schema updated successfully.');
    } catch (error) {
        console.error('Error updating schema:', error);
    } finally {
        await connection.end();
    }
}

updateSchema();
