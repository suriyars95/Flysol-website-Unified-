const mysql = require('mysql2/promise');

async function verify() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'flysol_cms'
    });

    try {
        console.log('--- Verifying Write Operations (CJS) ---');

        // 1. Add a Service
        const [sResult] = await connection.query(
            'INSERT INTO services (title, description, icon) VALUES (?, ?, ?)',
            ['Cloud Consulting', 'Expert guidance for your cloud journey.', 'Cloud']
        );
        console.log('Service added. ID:', sResult.insertId);

        // 2. Add a Product
        const [pResult] = await connection.query(
            'INSERT INTO products (name, description, price, image) VALUES (?, ?, ?, ?)',
            ['SaaS Starter', 'Everything you need to kickstart your SaaS.', 499.00, 'images/saas.jpg']
        );
        console.log('Product added. ID:', pResult.insertId);

        // 3. Add a Card
        const [cResult] = await connection.query(
            'INSERT INTO cards (title, content, type) VALUES (?, ?, ?)',
            ['New Feature', 'We have just launched a new dashboard view!', 'update']
        );
        console.log('Card added. ID:', cResult.insertId);

        console.log('--- Verification Summary ---');
        const [rows] = await connection.query('SELECT COUNT(*) as count FROM services');
        console.log('Total services after insertion:', rows[0].count);

        console.log('Data verified in MySQL.');
    } catch (err) {
        console.error('Verification failed:', err);
    } finally {
        await connection.end();
    }
}

verify();
