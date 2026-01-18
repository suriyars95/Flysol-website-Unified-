<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once 'db_config.php';

try {
    // Get sitemap settings
    $stmt = $pdo->query("SELECT base_url, last_generated, auto_regenerate FROM sitemap_settings LIMIT 1");
    $settings = $stmt->fetch(PDO::FETCH_ASSOC);
    
    // Check if sitemap file exists
    $sitemapPath = __DIR__ . '/../public/sitemap.xml';
    $sitemapExists = file_exists($sitemapPath);
    
    // Count URLs in sitemap if it exists
    $urlCount = 0;
    if ($sitemapExists) {
        $xml = @simplexml_load_file($sitemapPath);
        if ($xml) {
            $urlCount = count($xml->url);
        }
    }
    
    echo json_encode([
        'success' => true,
        'base_url' => $settings['base_url'] ?? 'https://example.com',
        'last_generated' => $settings['last_generated'],
        'auto_regenerate' => $settings['auto_regenerate'] == 1,
        'url_count' => $urlCount,
        'sitemap_exists' => $sitemapExists,
        'sitemap_url' => ($settings['base_url'] ?? 'https://example.com') . '/sitemap.xml'
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
?>
