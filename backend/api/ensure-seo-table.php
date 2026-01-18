<?php
require_once 'db_config.php';

try {
    $sql = "CREATE TABLE IF NOT EXISTS seo_settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        site_title VARCHAR(255) NOT NULL,
        meta_description TEXT,
        keywords TEXT,
        og_image_url VARCHAR(500),
        canonical_url VARCHAR(500),
        gsc_code VARCHAR(255),
        bing_code VARCHAR(255),
        lazy_load_images TINYINT(1) DEFAULT 1,
        enable_browser_caching TINYINT(1) DEFAULT 1,
        preload_hero_images TINYINT(1) DEFAULT 1,
        defer_non_critical_js TINYINT(1) DEFAULT 1,
        performance_score INT DEFAULT 100,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";
    
    $pdo->exec($sql);
    
    // Add performance columns if missing
    $performanceColumns = [
        'lazy_load_images' => 'TINYINT(1) DEFAULT 1',
        'enable_browser_caching' => 'TINYINT(1) DEFAULT 1',
        'preload_hero_images' => 'TINYINT(1) DEFAULT 1',
        'defer_non_critical_js' => 'TINYINT(1) DEFAULT 1',
        'performance_score' => 'INT DEFAULT 100'
    ];
    
    foreach ($performanceColumns as $column => $definition) {
        $stmt = $pdo->query("SHOW COLUMNS FROM seo_settings LIKE '$column'");
        if (!$stmt->fetch()) {
            $pdo->exec("ALTER TABLE seo_settings ADD COLUMN $column $definition");
            echo "Added '$column' to 'seo_settings'.\n";
        }
    }

    // Initial data
    $checkQ = $pdo->query("SELECT COUNT(*) FROM seo_settings");
    if ($checkQ->fetchColumn() == 0) {
        $pdo->exec("INSERT INTO seo_settings (id, site_title, meta_description) VALUES (1, 'Flysol Technology', 'Best IT & Software Solutions')");
    }

    echo json_encode(["success" => true, "message" => "SEO table ensured."]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "error" => $e->getMessage()]);
}
?>
