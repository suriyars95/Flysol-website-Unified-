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
    $query = "SELECT * FROM why_flysol_content ORDER BY id DESC";
    $stmt = $pdo->prepare($query);
    $stmt->execute();
    
    $whys = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    foreach ($whys as &$why) {
        if ($why['stats']) $why['stats'] = json_decode($why['stats']);
        if ($why['reasons']) $why['reasons'] = json_decode($why['reasons']);
    }
    
    http_response_code(200);
    echo json_encode($whys);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Database error: " . $e->getMessage()));
}
?>
