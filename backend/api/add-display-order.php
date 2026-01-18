<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

require_once 'db_config.php';

try {
    // Check if column exists
    $checkQuery = "SHOW COLUMNS FROM `services` LIKE 'display_order'";
    $result = $conn->query($checkQuery);

    if ($result->num_rows == 0) {
        // Add column if it doesn't exist
        $sql = "ALTER TABLE `services` ADD COLUMN `display_order` INT DEFAULT 0 AFTER `status`";
        if ($conn->query($sql) === TRUE) {
            echo json_encode(["status" => "success", "message" => "Column 'display_order' added successfully"]);
        } else {
            throw new Exception("Error adding column: " . $conn->error);
        }
    } else {
        echo json_encode(["status" => "success", "message" => "Column 'display_order' already exists"]);
    }
} catch (Exception $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}

$conn->close();
?>
