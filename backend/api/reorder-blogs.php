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
    
    if (!isset($data['blogs']) || !is_array($data['blogs'])) {
        throw new Exception("Invalid input data. 'blogs' array is required.");
    }
    
    $blogs = $data['blogs'];
    
    $pdo->beginTransaction();
    
    $sql = "UPDATE cards SET display_order = :order WHERE id = :id AND type = 'blog'";
    $stmt = $pdo->prepare($sql);
    
    foreach ($blogs as $index => $id) {
        $order = $index + 1;
        $stmt->bindValue(':order', $order, PDO::PARAM_INT);
        $stmt->bindValue(':id', $id, PDO::PARAM_INT);
        $stmt->execute();
    }
    
    $pdo->commit();
    echo json_encode(["status" => "success", "message" => "Blogs reordered successfully"]);
    
} catch (Exception $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
