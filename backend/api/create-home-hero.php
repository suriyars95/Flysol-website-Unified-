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

if (!empty($data->badge_text) && !empty($data->title)) {
    // Server-side length validation
    if (strlen($data->title) > 100) {
        http_response_code(400);
        echo json_encode(array("message" => "Title exceeds 100 characters."));
        exit();
    }
    try {
        // If creating as active, deactivate all other records first
        if (!empty($data->status) && $data->status === 'active') {
            $deactivate = "UPDATE home_hero SET status = 'inactive'";
            $pdo->exec($deactivate);
        }

        $query = "INSERT INTO home_hero (
                    badge_text, title, 
                    description, primary_cta_text, primary_cta_link, 
                    secondary_cta_text, secondary_cta_link, status
                  ) VALUES (
                    :badge_text, :title,
                    :description, :primary_cta_text, :primary_cta_link,
                    :secondary_cta_text, :secondary_cta_link, :status
                  )";
        
        $stmt = $pdo->prepare($query);
        
        $status = !empty($data->status) ? $data->status : 'inactive';
        
        $stmt->bindParam(":badge_text", $data->badge_text);
        $stmt->bindParam(":title", $data->title);
        $stmt->bindParam(":description", $data->description);
        $stmt->bindParam(":primary_cta_text", $data->primary_cta_text);
        $stmt->bindParam(":primary_cta_link", $data->primary_cta_link);
        $stmt->bindParam(":secondary_cta_text", $data->secondary_cta_text);
        $stmt->bindParam(":secondary_cta_link", $data->secondary_cta_link);
        $stmt->bindParam(":status", $status);
        
        if ($stmt->execute()) {
            http_response_code(201);
            echo json_encode(array(
                "message" => "Hero created successfully.",
                "id" => $pdo->lastInsertId()
            ));
        } else {
            http_response_code(503);
            echo json_encode(array("message" => "Unable to create hero."));
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(array("message" => "Database error: " . $e->getMessage()));
    }
} else {
    http_response_code(400);
    echo json_encode(array("message" => "Incomplete data. Badge text and title are required."));
}
?>
