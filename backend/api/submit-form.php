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

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(array("message" => "Method not allowed. Only POST is allowed.", "status" => "error"));
    exit();
}
    $data = json_decode(file_get_contents("php://input"), true);

    if (
        !empty($data['name']) &&
        !empty($data['email'])
    ) {
        try {
            $name = htmlspecialchars(strip_tags($data['name']));
            $email = filter_var($data['email'], FILTER_SANITIZE_EMAIL);
            $phone = !empty($data['phone']) ? htmlspecialchars(strip_tags($data['phone'])) : '';
            $message = !empty($data['message']) ? htmlspecialchars(strip_tags($data['message'])) : '';
            $page_source = !empty($data['page_source']) ? htmlspecialchars(strip_tags($data['page_source'])) : 'Unknown';

            $query = "INSERT INTO leads (name, email, phone, message, page_source) VALUES (:name, :email, :phone, :message, :page_source)";
            $stmt = $pdo->prepare($query);

            $stmt->bindParam(':name', $name);
            $stmt->bindParam(':email', $email);
            $stmt->bindParam(':phone', $phone);
            $stmt->bindParam(':message', $message);
            $stmt->bindParam(':page_source', $page_source);

            if ($stmt->execute()) {
                http_response_code(201);
                echo json_encode(array("message" => "Form submitted successfully.", "status" => "success"));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Unable to submit form.", "status" => "error"));
            }
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(array("message" => "Database error: " . $e->getMessage(), "status" => "error"));
        }
    } else {
        http_response_code(400);
        echo json_encode(array("message" => "Incomplete data. Name and email are required.", "status" => "error"));
    }
?>
