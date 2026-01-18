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
    $content = $data['content'] ?? '';
    
    // Validate content length (max 10,000 characters)
    if (strlen($content) > 10000) {
        echo json_encode([
            'success' => false,
            'message' => 'Content too long. Maximum 10,000 characters allowed.'
        ]);
        exit;
    }
    
    // Basic sanitization - remove any potential script tags or dangerous content
    $content = strip_tags($content);
    
    // Update robots.txt in database
    $stmt = $pdo->prepare("UPDATE sitemap_settings SET robots_txt = ? WHERE id = 1");
    $stmt->execute([$content]);
    
    echo json_encode([
        'success' => true,
        'message' => 'Robots.txt updated successfully'
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
?>
