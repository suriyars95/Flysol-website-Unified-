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
    $baseUrl = $data['base_url'] ?? '';
    $autoRegenerate = isset($data['auto_regenerate']) ? ($data['auto_regenerate'] ? 1 : 0) : 1;
    
    // Validate base URL
    if (empty($baseUrl) || !filter_var($baseUrl, FILTER_VALIDATE_URL)) {
        echo json_encode([
            'success' => false,
            'message' => 'Invalid base URL provided'
        ]);
        exit;
    }
    
    // Remove trailing slash from base URL
    $baseUrl = rtrim($baseUrl, '/');
    
    // Update settings
    $stmt = $pdo->prepare("UPDATE sitemap_settings SET base_url = ?, auto_regenerate = ? WHERE id = 1");
    $stmt->execute([$baseUrl, $autoRegenerate]);
    
    echo json_encode([
        'success' => true,
        'message' => 'Sitemap settings updated successfully'
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
?>
