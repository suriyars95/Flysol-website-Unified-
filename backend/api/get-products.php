<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

require_once 'db_config.php';

try {
    $query = "SELECT id, icon_id, name, solution, price, button_text, button_link, image, status, display_order, created_at, 
              seo_title, meta_description, focus_keywords, slug, canonical_url, no_index 
              FROM products 
              WHERE status = 'active' 
              ORDER BY display_order ASC, created_at DESC";
    $stmt = $pdo->prepare($query);
    $stmt->execute();

    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($products);
} catch(PDOException $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
