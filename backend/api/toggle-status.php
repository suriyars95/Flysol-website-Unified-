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

if (
    !empty($data->table) &&
    !empty($data->id) &&
    !empty($data->status)
) {
    // Whitelist allowed tables for security
    $allowed_tables = ['services', 'products', 'case_studies', 'cards', 'home_hero', 'about_content', 'why_flysol_content'];
    if (!in_array($data->table, $allowed_tables)) {
        http_response_code(400);
        echo json_encode(array("message" => "Invalid table name."));
        exit();
    }

    try {
        // Special logic for home_hero, about_content, and why_flysol_content: if setting to active, deactivate all others
        if (($data->table === 'home_hero' || $data->table === 'about_content' || $data->table === 'why_flysol_content') && $data->status === 'active') {
            $deactivate = "UPDATE " . $data->table . " SET status = 'inactive' WHERE id != :id";
            $stmt_deactivate = $pdo->prepare($deactivate);
            $stmt_deactivate->bindParam(":id", $data->id);
            $stmt_deactivate->execute();
        }

        $query = "UPDATE " . $data->table . " SET status = :status WHERE id = :id";
        $stmt = $pdo->prepare($query);

        $stmt->bindParam(":status", $data->status);
        $stmt->bindParam(":id", $data->id);

        if ($stmt->execute()) {
            http_response_code(200);
            echo json_encode(array("message" => "Status updated successfully."));
        } else {
            http_response_code(503);
            echo json_encode(array("message" => "Unable to update status."));
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(array("message" => "Database error: " . $e->getMessage()));
    }
} else {
    http_response_code(400);
    echo json_encode(array("message" => "Data is incomplete."));
}
?>
