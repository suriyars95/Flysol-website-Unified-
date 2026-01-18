<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

require_once 'db_config.php';

try {
    $all = isset($_GET['all']) && $_GET['all'] == '1';
    $statusQuery = $all ? "" : " AND status = 'active'";
    
    $query = "SELECT id, title, content, image, icon_id, is_highlight, status, display_order, created_at,
              seo_title, meta_description, focus_keywords, slug, canonical_url, no_index
              FROM cards 
              WHERE type = 'blog' $statusQuery 
              ORDER BY display_order ASC, created_at DESC";
    $stmt = $pdo->prepare($query);
    $stmt->execute();

    $blogs = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($blogs);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Database error: " . $e->getMessage()));
}
?>
