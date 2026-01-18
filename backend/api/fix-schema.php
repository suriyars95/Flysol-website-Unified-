<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once 'db_config.php';

try {
    echo "Checking schema for 'services' table...\n";

    // Check if created_at exists
    $stmt = $pdo->query("SHOW COLUMNS FROM services LIKE 'created_at'");
    $exists = $stmt->fetch();

    if (!$exists) {
        echo "Column 'created_at' does not exist. Adding it...\n";
        $sql = "ALTER TABLE services ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP";
        $pdo->exec($sql);
        echo "Column 'created_at' added successfully.\n";
    } else {
        echo "Column 'created_at' already exists.\n";
    }

    // Check if updated_at exists
    $stmt = $pdo->query("SHOW COLUMNS FROM services LIKE 'updated_at'");
    $exists = $stmt->fetch();

    if (!$exists) {
        echo "Column 'updated_at' does not exist. Adding it...\n";
        $sql = "ALTER TABLE services ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP";
        $pdo->exec($sql);
        echo "Column 'updated_at' added successfully.\n";
    } else {
        echo "Column 'updated_at' already exists.\n";
    }

    echo "Schema check complete.\n";

} catch(PDOException $e) {
    http_response_code(500);
    echo "Error: " . $e->getMessage();
}
?>
