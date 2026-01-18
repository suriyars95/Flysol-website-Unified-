import mysql from 'mysql2/promise';

async function verify() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'flysol_cms'
    });

    try {
        console.log('--- Verifying Write Operations ---');

        // 1. Add a Service
        const [sResult] = await connection.query(
            'INSERT INTO services (title, description, icon) VALUES (?, ?, ?)',
            ['Managed Hosting', 'Premium cloud hosting for mission-critical applications.', 'Server']
        );
        console.log('Service added. ID:', (sResult as any).insertId);

        // 2. Add a Product
        const [pResult] = await connection.query(
            'INSERT INTO products (name, description, price, image) VALUES (?, ?, ?, ?)',
            ['Enterprise Suite', 'Complete software package for large scale operations.', 1499.00, 'https://example.com/suite.jpg']
        );
        console.log('Product added. ID:', (pResult as any).insertId);

        // 3. Add a Card
        const [cResult] = await connection.query(
            'INSERT INTO cards (title, content, type) VALUES (?, ?, ?)',
            ['System Update', 'Database maintenance scheduled for 2 AM EST.', 'announcement']
        );
        console.log('Card added. ID:', (cResult as any).insertId);

        console.log('--- Verification Summary ---');
        const [rows] = await connection.query('SELECT COUNT(*) as count FROM services');
        console.log('Total services:', (rows as any)[0].count);

        console.log('All tests passed successfully.');
    } catch (err) {
        console.error('Verification failed:', err);
    } finally {
        await connection.end();
    }
}

verify();
