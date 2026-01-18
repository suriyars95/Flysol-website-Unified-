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
    $query = "SELECT id, title, icon, description, image, content, status, display_order, created_at, updated_at 
              FROM case_studies 
              WHERE status = 'active' 
              ORDER BY display_order ASC, created_at DESC";
    
    $stmt = $pdo->prepare($query);
    $stmt->execute();
    
    $case_studies = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode($case_studies);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Database error: " . $e->getMessage()));
}
?>
