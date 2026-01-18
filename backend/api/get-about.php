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
    $query = "SELECT * FROM about_content WHERE status = 'active' ORDER BY id DESC LIMIT 1";
    $stmt = $pdo->prepare($query);
    $stmt->execute();
    
    $about = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($about) {
        // Decode JSON fields
        if ($about['points']) $about['points'] = json_decode($about['points']);
        if ($about['stats']) $about['stats'] = json_decode($about['stats']);
        
        http_response_code(200);
        echo json_encode($about);
    } else {
        http_response_code(404);
        echo json_encode(array("message" => "No active about content found."));
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Database error: " . $e->getMessage()));
}
?>
