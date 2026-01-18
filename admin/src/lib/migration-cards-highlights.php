<?php
require_once 'api/db_config.php';

try {
    // Check current columns
    $stmt = $pdo->query("DESCRIBE cards");
    $fields = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    $alterations = [];
    
    // Add image if it doesn't exist
    if (!in_array('image', $fields)) {
        $alterations[] = "ADD COLUMN image VARCHAR(255) AFTER content";
    }
    
    // Add icon_id if it doesn't exist
    if (!in_array('icon_id', $fields)) {
        $alterations[] = "ADD COLUMN icon_id VARCHAR(50) AFTER image";
    }
    
    // Add is_highlight if it doesn't exist
    if (!in_array('is_highlight', $fields)) {
        $alterations[] = "ADD COLUMN is_highlight TINYINT(1) DEFAULT 0 AFTER icon_id";
    }
    
    if (count($alterations) > 0) {
        $sql = "ALTER TABLE cards " . implode(", ", $alterations);
        $pdo->exec($sql);
        echo "Cards table updated successfully.\n";
        echo "Added fields: " . implode(", ", array_map(function($alt) {
            preg_match('/ADD COLUMN (\w+)/', $alt, $matches);
            return $matches[1];
        }, $alterations)) . "\n";
    } else {
        echo "All fields already exist. No changes needed.\n";
    }
    
    // Show updated schema
    echo "\nUpdated schema:\n";
    $stmt = $pdo->query("DESCRIBE cards");
    $fields = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($fields as $field) {
        echo "- {$field['Field']} ({$field['Type']})\n";
    }

} catch (PDOException $e) {
    die("Error updating table: " . $e->getMessage() . "\n");
}
?>
