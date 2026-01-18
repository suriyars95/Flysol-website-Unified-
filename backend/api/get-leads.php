<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

require_once 'db_config.php';
// require_once 'auth_middleware.php';

// Temporarily return static JSON to confirm fetch success
// echo json_encode(array("status" => "success", "message" => "Fetch successful (Leads)", "data" => []));
// exit();

try {
    $query = "SELECT * FROM leads ORDER BY created_at DESC";
    $stmt = $pdo->prepare($query);
    $stmt->execute();

    $leads = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($leads);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Database error: " . $e->getMessage()));
}
?>
