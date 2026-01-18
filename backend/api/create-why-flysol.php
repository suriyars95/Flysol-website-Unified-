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

if (!empty($data->title)) {
    try {
        if (!empty($data->status) && $data->status === 'active') {
            $deactivate = "UPDATE why_flysol_content SET status = 'inactive'";
            $pdo->exec($deactivate);
        }

        $query = "INSERT INTO why_flysol_content (
                    badge_text, title, description, stats, reasons, status
                  ) VALUES (
                    :badge_text, :title, :description, :stats, :reasons, :status
                  )";
        
        $stmt = $pdo->prepare($query);
        
        $badge_text = !empty($data->badge_text) ? $data->badge_text : 'Why Flysol Tech?';
        $description = !empty($data->description) ? $data->description : '';
        $stats = !empty($data->stats) ? json_encode($data->stats) : '[]';
        $reasons = !empty($data->reasons) ? json_encode($data->reasons) : '[]';
        $status = !empty($data->status) ? $data->status : 'inactive';
        
        $stmt->bindParam(":badge_text", $badge_text);
        $stmt->bindParam(":title", $data->title);
        $stmt->bindParam(":description", $description);
        $stmt->bindParam(":stats", $stats);
        $stmt->bindParam(":reasons", $reasons);
        $stmt->bindParam(":status", $status);
        
        if ($stmt->execute()) {
            http_response_code(201);
            echo json_encode(array(
                "message" => "Why Flysol content created successfully.",
                "id" => $pdo->lastInsertId()
            ));
        } else {
            http_response_code(503);
            echo json_encode(array("message" => "Unable to create content."));
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(array("message" => "Database error: " . $e->getMessage()));
    }
} else {
    http_response_code(400);
    echo json_encode(array("message" => "Incomplete data. Title is required."));
}
?>
