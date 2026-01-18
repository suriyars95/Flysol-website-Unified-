<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");
header("X-Debug-Check: active");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'db_config.php';

try {
    $query = "SELECT id, badge_text, title, description, primary_cta_text, primary_cta_link, secondary_cta_text, secondary_cta_link, status FROM home_hero WHERE status = 'active' ORDER BY id DESC LIMIT 1";
    $stmt = $pdo->prepare($query);
    $stmt->execute();
    
    $hero = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($hero) {
        http_response_code(200);
        echo json_encode($hero);
    } else {
        http_response_code(404);
        echo json_encode(array("message" => "No active hero found."));
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Database error: " . $e->getMessage()));
}
?>
