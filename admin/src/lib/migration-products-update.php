<?php
require_once 'api/db_config.php';

try {
    // Check current columns
    $stmt = $pdo->query("DESCRIBE products");
    $fields = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    $alterations = [];
    
    // Add icon_id if it doesn't exist
    if (!in_array('icon_id', $fields)) {
        $alterations[] = "ADD COLUMN icon_id VARCHAR(50) AFTER id";
    }
    
    // Add button_text if it doesn't exist
    if (!in_array('button_text', $fields)) {
        $alterations[] = "ADD COLUMN button_text VARCHAR(100)";
    }
    
    // Add button_link if it doesn't exist
    if (!in_array('button_link', $fields)) {
        $alterations[] = "ADD COLUMN button_link VARCHAR(255)";
    }
    
    // Check if we need to rename description to solution
    $needsRename = in_array('description', $fields) && !in_array('solution', $fields);
    
    if (count($alterations) > 0) {
        $sql = "ALTER TABLE products " . implode(", ", $alterations);
        $pdo->exec($sql);
        echo "Products table updated with new fields.\n";
    }
    
    // Rename description to solution if needed
    if ($needsRename) {
        $pdo->exec("ALTER TABLE products CHANGE COLUMN description solution TEXT");
        echo "Renamed 'description' column to 'solution'.\n";
    }
    
    if (count($alterations) == 0 && !$needsRename) {
        echo "All fields already exist. No changes needed.\n";
    }
    
    // Show updated schema
    echo "\nUpdated schema:\n";
    $stmt = $pdo->query("DESCRIBE products");
    $fields = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($fields as $field) {
        echo "- {$field['Field']} ({$field['Type']})\n";
    }

} catch (PDOException $e) {
    die("Error updating table: " . $e->getMessage() . "\n");
}
?>
