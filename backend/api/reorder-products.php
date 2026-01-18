<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

ob_start();
require_once 'db_config.php';
ob_end_clean();

if (!isset($pdo)) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database connection failed"]);
    exit();
}

try {
    $input = file_get_contents("php://input");
    $data = json_decode($input, true);
    
    if (!isset($data['products']) || !is_array($data['products'])) {
        throw new Exception("Invalid input data. 'products' array is required.");
    }
    
    $products = $data['products'];
    
    $pdo->beginTransaction();
    
    $sql = "UPDATE products SET display_order = :order WHERE id = :id";
    $stmt = $pdo->prepare($sql);
    
    foreach ($products as $index => $id) {
        $order = $index + 1;
        $stmt->bindValue(':order', $order, PDO::PARAM_INT);
        $stmt->bindValue(':id', $id, PDO::PARAM_INT);
        $stmt->execute();
    }
    
    $pdo->commit();
    echo json_encode(["status" => "success", "message" => "Products reordered successfully"]);
    
} catch (Exception $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
