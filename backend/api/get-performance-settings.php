<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once 'db_config.php';

try {
    // Get performance settings
    $stmt = $pdo->query("SELECT lazy_load_images, enable_browser_caching, preload_hero_images, defer_non_critical_js, performance_score FROM seo_settings LIMIT 1");
    $settings = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($settings) {
        // Calculate status based on score
        $score = (int)$settings['performance_score'];
        $status = $score >= 80 ? 'Good' : ($score >= 50 ? 'Needs Improvement' : 'Poor');
        
        echo json_encode([
            'success' => true,
            'lazy_load_images' => (bool)$settings['lazy_load_images'],
            'enable_browser_caching' => (bool)$settings['enable_browser_caching'],
            'preload_hero_images' => (bool)$settings['preload_hero_images'],
            'defer_non_critical_js' => (bool)$settings['defer_non_critical_js'],
            'performance_score' => $score,
            'status' => $status
        ]);
    } else {
        // Return defaults if no settings exist
        echo json_encode([
            'success' => true,
            'lazy_load_images' => true,
            'enable_browser_caching' => true,
            'preload_hero_images' => true,
            'defer_non_critical_js' => true,
            'performance_score' => 100,
            'status' => 'Good'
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
