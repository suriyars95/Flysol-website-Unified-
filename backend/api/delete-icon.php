<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'db_config.php';

$data = json_decode(file_get_contents("php://input"));

if (empty($data->id)) {
    http_response_code(400);
    echo json_encode(array("message" => "Icon ID is required"));
    exit();
}

try {
    // Get icon path before deleting
    $query = "SELECT svg_path FROM icon_assets WHERE id = :id";
    $stmt = $pdo->prepare($query);
    $stmt->bindParam(":id", $data->id);
    $stmt->execute();
    
    $icon = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$icon) {
        http_response_code(404);
        echo json_encode(array("message" => "Icon not found"));
        exit();
    }
    
    // Delete from database
    $deleteQuery = "DELETE FROM icon_assets WHERE id = :id";
    $deleteStmt = $pdo->prepare($deleteQuery);
    $deleteStmt->bindParam(":id", $data->id);
    
    if ($deleteStmt->execute()) {
        // Delete file from filesystem
        $filePath = __DIR__ . '/../public' . $icon['svg_path'];
        if (file_exists($filePath)) {
            unlink($filePath);
        }
        
        // Also delete from main website
        $websitePath = 'D:/Projects_company/Flysol-Technology-main/public' . $icon['svg_path'];
        if (file_exists($websitePath)) {
            unlink($websitePath);
        }
        
        echo json_encode(array("message" => "Icon deleted successfully"));
    } else {
        http_response_code(503);
        echo json_encode(array("message" => "Failed to delete icon"));
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Database error: " . $e->getMessage()));
}
?>
