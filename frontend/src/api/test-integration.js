const API_BASE_URL = 'http://localhost/flysol-backend/api';

async function testApi(endpoint) {
    try {
        const response = await fetch(`${API_BASE_URL}/${endpoint}`);
        const data = await response.json();
        console.log(`✅ ${endpoint}:`, Array.isArray(data) ? `${data.length} items found` : 'Object returned');
        return data;
    } catch (error) {
        console.error(`❌ ${endpoint} failed:`, error.message);
        return null;
    }
}

async function runTests() {
    console.log('Starting API integration tests...\n');

    await testApi('get-services.php');
    await testApi('get-products.php');
    await testApi('get-blogs.php');
    await testApi('get-case-studies-unified.php');
    await testApi('get-home-hero.php');
    await testApi('get-home-blogs.php');

    console.log('\nTests completed.');
}

runTests();
