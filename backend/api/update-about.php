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

if (!empty($data->id) && !empty($data->title)) {
    try {
        // If setting this record to active, deactivate all others first
        if (!empty($data->status) && $data->status === 'active') {
            $deactivate = "UPDATE about_content SET status = 'inactive' WHERE id != :id";
            $stmt_deactivate = $pdo->prepare($deactivate);
            $stmt_deactivate->bindParam(":id", $data->id);
            $stmt_deactivate->execute();
        }

        $query = "UPDATE about_content SET 
                    badge_text = :badge_text,
                    title = :title,
                    description = :description,
                    points = :points,
                    stats = :stats,
                    status = :status
                  WHERE id = :id";
        
        $stmt = $pdo->prepare($query);
        
        $points = !empty($data->points) ? json_encode($data->points) : '[]';
        $stats = !empty($data->stats) ? json_encode($data->stats) : '[]';
        
        $stmt->bindParam(":badge_text", $data->badge_text);
        $stmt->bindParam(":title", $data->title);
        $stmt->bindParam(":description", $data->description);
        $stmt->bindParam(":points", $points);
        $stmt->bindParam(":stats", $stats);
        $stmt->bindParam(":status", $data->status);
        $stmt->bindParam(":id", $data->id);
        
        if ($stmt->execute()) {
            echo json_encode(array("message" => "About content updated successfully."));
        } else {
            http_response_code(503);
            echo json_encode(array("message" => "Unable to update about content."));
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(array("message" => "Database error: " . $e->getMessage()));
    }
} else {
    http_response_code(400);
    echo json_encode(array("message" => "Incomplete data. ID and Title are required."));
}
?>
