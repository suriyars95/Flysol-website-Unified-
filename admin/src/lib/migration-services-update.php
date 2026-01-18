<?php
require_once 'api/db_config.php';

try {
    // Check if columns already exist
    $stmt = $pdo->query("DESCRIBE services");
    $fields = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    $alterations = [];
    
    if (!in_array('icon_id', $fields)) {
        $alterations[] = "ADD COLUMN icon_id VARCHAR(50) AFTER id";
    }
    
    if (!in_array('short_title', $fields)) {
        $alterations[] = "ADD COLUMN short_title VARCHAR(100) AFTER icon_id";
    }
    
    if (!in_array('description', $fields)) {
        $alterations[] = "ADD COLUMN description TEXT AFTER title";
    }
    
    if (count($alterations) > 0) {
        $sql = "ALTER TABLE services " . implode(", ", $alterations);
        $pdo->exec($sql);
        echo "Services table updated successfully.\n";
        echo "Added fields: " . implode(", ", array_map(function($alt) {
            preg_match('/ADD COLUMN (\w+)/', $alt, $matches);
            return $matches[1];
        }, $alterations)) . "\n";
    } else {
        echo "All fields already exist. No changes needed.\n";
    }
    
    // Show updated schema
    echo "\nUpdated schema:\n";
    $stmt = $pdo->query("DESCRIBE services");
    $fields = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($fields as $field) {
        echo "- {$field['Field']} ({$field['Type']})\n";
    }

} catch (PDOException $e) {
    die("Error updating table: " . $e->getMessage() . "\n");
}
?>
