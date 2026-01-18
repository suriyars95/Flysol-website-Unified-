<?php
// api/auth_middleware.php
session_start();

// For local testing, we can use a simple session check.
// In a real app, this would check for a valid session token or user ID.
function checkAuth() {
    if (!isset($_SESSION['authenticated']) || $_SESSION['authenticated'] !== true) {
        http_response_code(401);
        echo json_encode(["message" => "Unauthorized access. Please log in.", "status" => "error"]);
        exit();
    }
}
?>
