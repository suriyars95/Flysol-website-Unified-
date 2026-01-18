<?php
require_once 'api/db_config.php';

try {
    $stmt = $pdo->query("DESCRIBE cards");
    $fields = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo "Current schema for 'cards' (blog/case-studies):\n";
    foreach ($fields as $field) {
        echo "- {$field['Field']} ({$field['Type']}) {$field['Null']} {$field['Key']} {$field['Default']}\n";
    }

    $stmt = $pdo->query("SELECT * FROM cards WHERE type = 'blog' LIMIT 1");
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    if ($row) {
        echo "\nSample blog row:\n";
        print_r($row);
    }

} catch (PDOException $e) {
    die("Error checking schema: " . $e->getMessage() . "\n");
}
?>
