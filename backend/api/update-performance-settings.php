<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once 'db_config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

try {
    // Get boolean values
    $lazyLoadImages = isset($data['lazy_load_images']) ? ($data['lazy_load_images'] ? 1 : 0) : 1;
    $enableBrowserCaching = isset($data['enable_browser_caching']) ? ($data['enable_browser_caching'] ? 1 : 0) : 1;
    $preloadHeroImages = isset($data['preload_hero_images']) ? ($data['preload_hero_images'] ? 1 : 0) : 1;
    $deferNonCriticalJs = isset($data['defer_non_critical_js']) ? ($data['defer_non_critical_js'] ? 1 : 0) : 1;
    
    // Calculate performance score (each feature = 25 points)
    $score = 0;
    if ($lazyLoadImages) $score += 25;
    if ($enableBrowserCaching) $score += 25;
    if ($preloadHeroImages) $score += 25;
    if ($deferNonCriticalJs) $score += 25;
    
    // Determine status
    $status = $score >= 80 ? 'Good' : ($score >= 50 ? 'Needs Improvement' : 'Poor');
    
    // Update settings
    $stmt = $pdo->prepare("
        UPDATE seo_settings 
        SET lazy_load_images = ?, 
            enable_browser_caching = ?, 
            preload_hero_images = ?, 
            defer_non_critical_js = ?,
            performance_score = ?
        WHERE id = 1
    ");
    
    $stmt->execute([
        $lazyLoadImages,
        $enableBrowserCaching,
        $preloadHeroImages,
        $deferNonCriticalJs,
        $score
    ]);
    
    echo json_encode([
        'success' => true,
        'message' => 'Performance settings updated successfully',
        'performance_score' => $score,
        'status' => $status
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
?>
