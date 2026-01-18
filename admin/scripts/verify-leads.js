const mysql = require('mysql2/promise');

async function verifyFormSubmission() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'flysol_cms'
    });

    try {
        console.log('--- Verifying Leads Table Content ---');
        const [rows] = await connection.query('SELECT * FROM leads ORDER BY created_at DESC LIMIT 5');

        if (rows.length > 0) {
            console.log(`Found ${rows.length} leads in the database.`);
            rows.forEach(lead => {
                console.log(`- [${lead.status}] ${lead.name} (${lead.email}) from ${lead.page_source}`);
            });
        } else {
            console.log('No leads found yet. Please submit a form on the frontend.');
        }

    } catch (error) {
        console.error('Verification failed:', error);
    } finally {
        await connection.end();
    }
}

verifyFormSubmission();
