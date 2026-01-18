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

if (!empty($data->email)) {
    $email = filter_var($data->email, FILTER_SANITIZE_EMAIL);

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(array("message" => "Invalid email format."));
        exit();
    }

    try {
        // Check if exists
        $checkStmt = $pdo->prepare("SELECT id FROM subscribers WHERE email = ?");
        $checkStmt->execute([$email]);
        
        if ($checkStmt->rowCount() > 0) {
            http_response_code(409); // Conflict
            echo json_encode(array("message" => "Email already subscribed."));
            exit();
        }

        $query = "INSERT INTO subscribers (email) VALUES (:email)";
        $stmt = $pdo->prepare($query);
        $stmt->bindParam(":email", $email);

        if ($stmt->execute()) {
            http_response_code(201);
            echo json_encode(array("message" => "Successfully subscribed!"));
        } else {
            http_response_code(503);
            echo json_encode(array("message" => "Unable to subscribe."));
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(array("message" => "Database error: " . $e->getMessage()));
    }
} else {
    http_response_code(400);
    echo json_encode(array("message" => "Incomplete data. Email is required."));
}
?>
