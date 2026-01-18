<?php
require_once 'api/db_config.php';

try {
    $stmt = $pdo->query("DESCRIBE products");
    $fields = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo "Current schema for 'products':\n";
    foreach ($fields as $field) {
        echo "- {$field['Field']} ({$field['Type']}) {$field['Null']} {$field['Key']} {$field['Default']}\n";
    }

    $stmt = $pdo->query("SELECT * FROM products LIMIT 1");
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    if ($row) {
        echo "\nSample row:\n";
        print_r($row);
    }

} catch (PDOException $e) {
    die("Error checking schema: " . $e->getMessage() . "\n");
}
?>
