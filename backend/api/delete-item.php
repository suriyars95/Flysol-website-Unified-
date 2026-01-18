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

if (!empty($data->table) && !empty($data->id)) {
    // Validate table name to prevent SQL injection
    $allowed_tables = ['services', 'products', 'cards'];
    if (!in_array($data->table, $allowed_tables)) {
        http_response_code(400);
        echo json_encode(array("message" => "Invalid table specified."));
        exit();
    }

    try {
        $query = "DELETE FROM " . $data->table . " WHERE id = :id";
        $stmt = $pdo->prepare($query);

        $stmt->bindParam(":id", $data->id);

        if ($stmt->execute()) {
            echo json_encode(array("message" => "Item deleted successfully."));
        } else {
            http_response_code(503);
            echo json_encode(array("message" => "Unable to delete item."));
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(array("message" => "Database error: " . $e->getMessage()));
    }
} else {
    http_response_code(400);
    echo json_encode(array("message" => "Incomplete data. Table and ID are required."));
}
?>
