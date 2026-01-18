<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'db_config.php';

try {
    $query = "SELECT id, title, content, image, icon_id, created_at 
              FROM cards 
              WHERE type = 'blog' AND status = 'active' AND is_highlight = 1 
              ORDER BY created_at DESC 
              LIMIT 3";
    
    $stmt = $pdo->prepare($query);
    $stmt->execute();
    
    $highlights = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode($highlights);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Database error: " . $e->getMessage()));
}
?>
