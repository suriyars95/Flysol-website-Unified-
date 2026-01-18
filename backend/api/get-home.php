<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

require_once 'db_config.php';

// Temporarily return static JSON to confirm fetch success
// echo json_encode(array("status" => "success", "message" => "Fetch successful (Home)", "data" => []));
// exit();

try {
    // get-home typically returns a collection of content blocks (cards)
    $query = "SELECT id, title, content, type, created_at FROM cards WHERE status = 'active' ORDER BY created_at DESC";
    $stmt = $pdo->prepare($query);
    $stmt->execute();

    $cards = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($cards);
} catch(PDOException $e) {
    echo json_encode(["error" => $e->getMessage()]);
}
?>
