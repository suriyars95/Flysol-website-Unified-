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
    $query = "SELECT * FROM about_content ORDER BY id DESC";
    $stmt = $pdo->prepare($query);
    $stmt->execute();
    
    $abouts = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Decode JSON fields for each record
    foreach ($abouts as &$about) {
        if ($about['points']) $about['points'] = json_decode($about['points']);
        if ($about['stats']) $about['stats'] = json_decode($about['stats']);
    }
    
    http_response_code(200);
    echo json_encode($abouts);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Database error: " . $e->getMessage()));
}
?>
