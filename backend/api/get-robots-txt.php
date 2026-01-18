<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once 'db_config.php';

try {
    // Get robots.txt content from database
    $stmt = $pdo->query("SELECT robots_txt, base_url FROM sitemap_settings LIMIT 1");
    $settings = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($settings && $settings['robots_txt']) {
        echo json_encode([
            'success' => true,
            'content' => $settings['robots_txt'],
            'base_url' => $settings['base_url'] ?? 'https://example.com'
        ]);
    } else {
        // Return default if not set
        $defaultContent = "User-agent: *\nDisallow: /admin\nDisallow: /api\nDisallow: /backend-api\nAllow: /\n\n# Sitemap\nSitemap: {BASE_URL}/sitemap.xml\n\n# Crawl-delay (optional, uncomment if needed)\n# Crawl-delay: 10";
        echo json_encode([
            'success' => true,
            'content' => $defaultContent,
            'base_url' => $settings['base_url'] ?? 'https://example.com'
        ]);
    }
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
?>
