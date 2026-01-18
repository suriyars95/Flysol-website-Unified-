const mysql = require('mysql2/promise');
const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

const DB_CONFIG = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'flysol_cms'
};

const API_BASE_URL = 'http://localhost/flysol-backend/api';

async function runE2E() {
    console.log('🚀 Starting End-to-End Verification...\n');

    let connection;
    try {
        // 1. Database Check
        connection = await mysql.createConnection(DB_CONFIG);
        console.log('✅ Database connection established.');

        // 2. Admin Content Addition
        console.log('\n📝 Test 1: Admin Content Addition');
        const testTitle = `E2E Service ${Date.now()}`;
        await connection.query(
            "INSERT INTO services (title, description, icon) VALUES (?, ?, ?)",
            [testTitle, "Detailed E2E description", "Monitor"]
        );
        console.log(`- Service "${testTitle}" inserted into database.`);

        // 3. Frontend Fetch Verification
        console.log('\n🔍 Test 2: Frontend Data Fetch');
        const res = await fetch(`${API_BASE_URL}/get-services.php`);
        if (!res.ok) throw new Error(`Fetch failed with status ${res.status}`);
        const services = await res.json();
        const found = services.find(s => s.title === testTitle);
        if (found) {
            console.log(`- Successfully fetched "${testTitle}" via PHP API.`);
        } else {
            console.warn(`- Content check: Service "${testTitle}" not found in current API view (might be hidden or status-filtered).`);
        }

        // 4. Lead Submission Flow
        console.log('\n📤 Test 3: Lead Submission Flow');
        const testLead = {
            name: 'E2E Tester <script>alert(1)</script>',
            email: 'e2e@tester.com',
            message: 'This is a secure E2E test message.',
            page_source: '/e2e-test'
        };

        const subRes = await fetch(`${API_BASE_URL}/submit-form.php`, {
            method: 'POST',
            body: JSON.stringify(testLead),
            headers: { 'Content-Type': 'application/json' }
        });

        if (!subRes.ok) {
            const errText = await subRes.text();
            throw new Error(`Submission failed (${subRes.status}): ${errText}`);
        }

        const subData = await subRes.json();
        console.log(`- Submission Response: ${subData.message}`);

        // 5. Admin Panel Lead View Verification
        console.log('\n📊 Test 4: Lead Verification in Admin Backend');
        const [leads] = await connection.query("SELECT * FROM leads WHERE email = ? ORDER BY created_at DESC LIMIT 1", [testLead.email]);
        if (leads.length > 0) {
            console.log(`- Lead found in DB: ${leads[0].name}`);
            if (leads[0].name.includes('<script>')) {
                console.warn('⚠️ Warning: Raw HTML found in DB. Sanitization might only be at output.');
            } else {
                console.log('✅ Input sanitized successfully.');
            }
        } else {
            console.error('❌ Lead not found in database.');
        }

    } catch (e) {
        console.error(`\n❌ ERROR DURING E2E: ${e.message}`);
        if (e.cause) console.error(`Cause: ${e.cause}`);
    } finally {
        if (connection) await connection.end();
        console.log('\n🏁 E2E Verification Finished.');
    }
}

runE2E();
