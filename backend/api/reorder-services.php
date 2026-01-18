<?php
// Set specific CORS headers first
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json");

// Handle preflight request immediately
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Include database configuration
// Suppress headers from db_config since we already sent them
ob_start();
require_once 'db_config.php';
ob_end_clean();

// db_config.php provides $pdo
if (!isset($pdo)) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database connection failed (PDO not found)"]);
    exit();
}

try {
    $input = file_get_contents("php://input");
    $data = json_decode($input, true);
    
    if (!isset($data['services']) || !is_array($data['services'])) {
        throw new Exception("Invalid input data. 'services' array is required. Received: " . $input);
    }
    
    $services = $data['services'];
    
    $pdo->beginTransaction();
    
    $sql = "UPDATE services SET display_order = :order WHERE id = :id";
    $stmt = $pdo->prepare($sql);
    
    foreach ($services as $index => $id) {
        $order = $index + 1;
        $stmt->bindValue(':order', $order, PDO::PARAM_INT);
        $stmt->bindValue(':id', $id, PDO::PARAM_INT);
        $stmt->execute();
    }
    
    $pdo->commit();
    echo json_encode(["status" => "success", "message" => "Services reordered successfully"]);
    
} catch (Exception $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
