<?php
// api/login.php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

session_start();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    
    // Simple hardcoded credentials for demo/local testing
    $user = "admin";
    $pass = "flysol2026";

    if (!empty($data['username']) && !empty($data['password'])) {
        if ($data['username'] === $user && $data['password'] === $pass) {
            $_SESSION['authenticated'] = true;
            $_SESSION['user'] = $user;
            echo json_encode(["message" => "Login successful.", "status" => "success"]);
        } else {
            http_response_code(401);
            echo json_encode(["message" => "Invalid credentials.", "status" => "error"]);
        }
    } else {
        http_response_code(400);
        echo json_encode(["message" => "Username and password required.", "status" => "error"]);
    }
} else {
    http_response_code(405);
    echo json_encode(["message" => "Method not allowed.", "status" => "error"]);
}
?>
