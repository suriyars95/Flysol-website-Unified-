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

$input = file_get_contents("php://input");
file_put_contents("upd_debug.txt", "Received: " . $input . "\n", FILE_APPEND);
$data = json_decode($input);

if (!empty($data->id)) {
    // Server-side length validation
    if (isset($data->title) && strlen($data->title) > 100) {
        http_response_code(400);
        echo json_encode(array("message" => "Title exceeds 100 characters."));
        exit();
    }
    try {
        // If setting this record to active, deactivate all others first
        if (!empty($data->status) && $data->status === 'active') {
            $deactivate = "UPDATE home_hero SET status = 'inactive' WHERE id != :id";
            $stmt_deactivate = $pdo->prepare($deactivate);
            $stmt_deactivate->bindParam(":id", $data->id);
            $stmt_deactivate->execute();
        }

        $query = "UPDATE home_hero SET 
                    badge_text = :badge_text,
                    title = :title,
                    description = :description,
                    primary_cta_text = :primary_cta_text,
                    primary_cta_link = :primary_cta_link,
                    secondary_cta_text = :secondary_cta_text,
                    secondary_cta_link = :secondary_cta_link,
                    status = :status
                  WHERE id = :id";
        
        $stmt = $pdo->prepare($query);
        
        $stmt->bindParam(":badge_text", $data->badge_text);
        $stmt->bindParam(":title", $data->title);
        $stmt->bindParam(":description", $data->description);
        $stmt->bindParam(":primary_cta_text", $data->primary_cta_text);
        $stmt->bindParam(":primary_cta_link", $data->primary_cta_link);
        $stmt->bindParam(":secondary_cta_text", $data->secondary_cta_text);
        $stmt->bindParam(":secondary_cta_link", $data->secondary_cta_link);
        $stmt->bindParam(":status", $data->status);
        $stmt->bindParam(":id", $data->id);
        
        if ($stmt->execute()) {
            file_put_contents("upd_debug.txt", "Update Success\n", FILE_APPEND);
            echo json_encode(array("message" => "Hero updated successfully."));
        } else {
            file_put_contents("upd_debug.txt", "Update Failed: " . implode(" ", $stmt->errorInfo()) . "\n", FILE_APPEND);
            http_response_code(503);
            echo json_encode(array("message" => "Unable to update hero."));
        }
    } catch (PDOException $e) {
        file_put_contents("upd_debug.txt", "DB Error: " . $e->getMessage() . "\n", FILE_APPEND);
        http_response_code(500);
        echo json_encode(array("message" => "Database error: " . $e->getMessage()));
    }
} else {
    http_response_code(400);
    echo json_encode(array("message" => "Incomplete data. ID is required."));
}
?>
