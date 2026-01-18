<?php
require_once 'api/db_config.php';

try {
    // Create icon_assets table
    $createTableSQL = "CREATE TABLE IF NOT EXISTS icon_assets (
        id INT AUTO_INCREMENT PRIMARY KEY,
        icon_name VARCHAR(100) NOT NULL UNIQUE,
        svg_path VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_icon_name (icon_name)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
    
    $pdo->exec($createTableSQL);
    echo "✓ icon_assets table created successfully.\n";
    
    // Create upload directory if it doesn't exist
    $uploadDir = __DIR__ . '/../public/icons';
    if (!file_exists($uploadDir)) {
        if (mkdir($uploadDir, 0755, true)) {
            echo "✓ Upload directory created: $uploadDir\n";
        } else {
            echo "✗ Failed to create upload directory\n";
        }
    } else {
        echo "✓ Upload directory already exists: $uploadDir\n";
    }
    
    // Also create in main website public directory
    $websiteUploadDir = 'D:/Projects_company/Flysol-Technology-main/public/icons';
    if (!file_exists($websiteUploadDir)) {
        if (mkdir($websiteUploadDir, 0755, true)) {
            echo "✓ Website upload directory created: $websiteUploadDir\n";
        } else {
            echo "✗ Failed to create website upload directory\n";
        }
    } else {
        echo "✓ Website upload directory already exists: $websiteUploadDir\n";
    }
    
    // Show table structure
    echo "\nTable structure:\n";
    $stmt = $pdo->query("DESCRIBE icon_assets");
    $fields = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($fields as $field) {
        echo "- {$field['Field']} ({$field['Type']})\n";
    }
    
} catch (PDOException $e) {
    die("Error: " . $e->getMessage() . "\n");
}
?>
