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
    $query = "SELECT site_title, meta_description, keywords, og_image_url, canonical_url, gsc_code, bing_code FROM seo_settings LIMIT 1";
    $stmt = $pdo->prepare($query);
    $stmt->execute();
    
    $settings = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($settings) {
        http_response_code(200);
        echo json_encode($settings);
    } else {
        http_response_code(404);
        echo json_encode(array("message" => "SEO settings not found."));
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Database error: " . $e->getMessage()));
}
?>
