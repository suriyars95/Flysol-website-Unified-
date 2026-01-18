const mysql = require('mysql2/promise');

async function validateDataFlow() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'flysol_cms'
    });

    try {
        console.log('--- Data Flow Validation ---');

        // 1. Update an existing service (ID: 1)
        console.log('Updating Service ID 1...');
        await connection.query(
            'UPDATE services SET title = ? WHERE id = 1',
            ['Updated Managed Hosting v2']
        );

        // 2. Fetch via SQL to confirm DB update
        const [dbRows] = await connection.query('SELECT title FROM services WHERE id = 1');
        console.log('DB Title:', dbRows[0].title);

        console.log('Validation update complete. User should now refresh frontend to see "Updated Managed Hosting v2".');
    } catch (error) {
        console.error('Validation failed:', error);
    } finally {
        await connection.end();
    }
}

validateDataFlow();
