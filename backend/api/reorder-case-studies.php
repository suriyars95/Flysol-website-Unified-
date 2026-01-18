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
    
    if (!isset($data['case_studies']) || !is_array($data['case_studies'])) {
        throw new Exception("Invalid input data. 'case_studies' array is required.");
    }
    
    $case_studies = $data['case_studies'];
    
    $pdo->beginTransaction();
    
    $sql = "UPDATE case_studies SET display_order = :order WHERE id = :id";
    $stmt = $pdo->prepare($sql);
    
    foreach ($case_studies as $index => $id) {
        $order = $index + 1;
        $stmt->bindValue(':order', $order, PDO::PARAM_INT);
        $stmt->bindValue(':id', $id, PDO::PARAM_INT);
        $stmt->execute();
    }
    
    $pdo->commit();
    echo json_encode(["status" => "success", "message" => "Case studies reordered successfully"]);
    
} catch (Exception $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
