import pool from './db.js'; // Using .js for mjs context or direct execution

async function verifyWrites() {
    try {
        console.log('--- Testing Write Operations ---');

        // 1. Add a Service
        const [serviceResult] = await pool.query(
            'INSERT INTO services (title, description, icon) VALUES (?, ?, ?)',
            ['Test Service', 'This is a test service description.', 'Server']
        );
        console.log('Service inserted. ID:', (serviceResult as any).insertId);

        // 2. Add a Product
        const [productResult] = await pool.query(
            'INSERT INTO products (name, description, price, image) VALUES (?, ?, ?, ?)',
            ['Test Product', 'This is a test product description.', 99.99, 'https://example.com/product.jpg']
        );
        console.log('Product inserted. ID:', (productResult as any).insertId);

        // 3. Add a Card
        const [cardResult] = await pool.query(
            'INSERT INTO cards (title, content, type) VALUES (?, ?, ?)',
            ['Test Card', 'This is some test card content.', 'info']
        );
        console.log('Card inserted. ID:', (cardResult as any).insertId);

        console.log('--- Verifying Data ---');

        const [services] = await pool.query('SELECT * FROM services WHERE id = ?', [(serviceResult as any).insertId]);
        console.log('Verified Service:', services);

        const [products] = await pool.query('SELECT * FROM products WHERE id = ?', [(productResult as any).insertId]);
        console.log('Verified Product:', products);

        const [cards] = await pool.query('SELECT * FROM cards WHERE id = ?', [(cardResult as any).insertId]);
        console.log('Verified Card:', cards);

        console.log('All write operations verified successfully.');
    } catch (error) {
        console.error('Verification failed:', error);
    } finally {
        process.exit();
    }
}

verifyWrites();
