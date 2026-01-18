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
require_once 'auth_middleware.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(array("message" => "Method not allowed. Only POST is allowed.", "status" => "error"));
    exit();
}
    $data = json_decode(file_get_contents("php://input"), true);

    if (!empty($data['id']) && !empty($data['status'])) {
        try {
            $id = $data['id'];
            $status = $data['status'];

            $allowed_statuses = ['New', 'Contacted', 'Closed'];
            if (!in_array($status, $allowed_statuses)) {
                http_response_code(400);
                echo json_encode(array("message" => "Invalid status."));
                exit();
            }

            $query = "UPDATE leads SET status = :status WHERE id = :id";
            $stmt = $pdo->prepare($query);

            $stmt->bindParam(':status', $status);
            $stmt->bindParam(':id', $id);

            if ($stmt->execute()) {
                echo json_encode(array("message" => "Status updated successfully.", "status" => "success"));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Unable to update status.", "status" => "error"));
            }
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(array("message" => "Database error: " . $e->getMessage(), "status" => "error"));
        }
    } else {
        http_response_code(400);
        echo json_encode(array("message" => "Incomplete data.", "status" => "error"));
    }
?>
