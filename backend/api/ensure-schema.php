<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: text/plain; charset=UTF-8");

require_once 'db_config.php';

try {
    echo "Starting schema synchronization...\n\n";

    // 0. Sitemap Settings Table
    echo "Syncing 'sitemap_settings' table...\n";
    $sql = "CREATE TABLE IF NOT EXISTS sitemap_settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        base_url VARCHAR(500) NOT NULL DEFAULT 'https://example.com',
        last_generated TIMESTAMP NULL,
        auto_regenerate TINYINT(1) DEFAULT 1,
        robots_txt TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";
    $pdo->exec($sql);
    
    // Insert default settings if table is empty
    $stmt = $pdo->query("SELECT COUNT(*) FROM sitemap_settings");
    if ($stmt->fetchColumn() == 0) {
        $defaultRobotsTxt = "User-agent: *\nDisallow: /admin\nDisallow: /api\nDisallow: /backend-api\nAllow: /\n\n# Sitemap\nSitemap: {BASE_URL}/sitemap.xml\n\n# Crawl-delay (optional, uncomment if needed)\n# Crawl-delay: 10";
        $stmt = $pdo->prepare("INSERT INTO sitemap_settings (base_url, auto_regenerate, robots_txt) VALUES ('https://example.com', 1, ?)");
        $stmt->execute([$defaultRobotsTxt]);
        echo "Inserted default sitemap settings.\n";
    }
    
    // Add robots_txt column if missing
    $stmt = $pdo->query("SHOW COLUMNS FROM sitemap_settings LIKE 'robots_txt'");
    if (!$stmt->fetch()) {
        $defaultRobotsTxt = "User-agent: *\nDisallow: /admin\nDisallow: /api\nDisallow: /backend-api\nAllow: /\n\n# Sitemap\nSitemap: {BASE_URL}/sitemap.xml\n\n# Crawl-delay (optional, uncomment if needed)\n# Crawl-delay: 10";
        $pdo->exec("ALTER TABLE sitemap_settings ADD COLUMN robots_txt TEXT");
        $pdo->prepare("UPDATE sitemap_settings SET robots_txt = ? WHERE robots_txt IS NULL")->execute([$defaultRobotsTxt]);
        echo "Added 'robots_txt' column to 'sitemap_settings'.\n";
    }
    echo "Table 'sitemap_settings' is ready.\n\n";

    // 1. Case Studies Table
    echo "Syncing 'case_studies' table...\n";
    $sql = "CREATE TABLE IF NOT EXISTS case_studies (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        icon VARCHAR(100) DEFAULT 'Code',
        description TEXT,
        image VARCHAR(255),
        content TEXT,
        status ENUM('active', 'inactive') DEFAULT 'active',
        display_order INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_status (status),
        INDEX idx_display_order (display_order),
        INDEX idx_created_at (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";
    $pdo->exec($sql);

    // Check for missing columns in case_studies
    $stmt = $pdo->query("SHOW COLUMNS FROM case_studies LIKE 'display_order'");
    if (!$stmt->fetch()) {
        $pdo->exec("ALTER TABLE case_studies ADD COLUMN display_order INT DEFAULT 0 AFTER status");
        echo "Added 'display_order' to 'case_studies'.\n";
    }
    
    // Add SEO columns to case_studies (define here since it's used before services)
    $seoColumns = [
        'seo_title' => "VARCHAR(255)",
        'meta_description' => "TEXT",
        'focus_keywords' => "VARCHAR(500)",
        'slug' => "VARCHAR(255)",
        'canonical_url' => "VARCHAR(500)",
        'no_index' => "TINYINT(1) DEFAULT 0",
        'og_image' => "VARCHAR(500)"
    ];
    
    foreach ($seoColumns as $column => $type) {
        $stmt = $pdo->query("SHOW COLUMNS FROM case_studies LIKE '$column'");
        if (!$stmt->fetch()) {
            $pdo->exec("ALTER TABLE case_studies ADD COLUMN $column $type");
            echo "Added '$column' to 'case_studies'.\n";
        }
    }
    echo "Table 'case_studies' is ready.\n\n";

    // 2. Services Table
    echo "Syncing 'services' table...\n";
    $sql = "CREATE TABLE IF NOT EXISTS services (
        id INT AUTO_INCREMENT PRIMARY KEY,
        icon_id VARCHAR(100) DEFAULT 'Monitor',
        short_title VARCHAR(255),
        title VARCHAR(255) NOT NULL,
        description TEXT,
        status ENUM('active', 'inactive') DEFAULT 'active',
        display_order INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_status (status),
        INDEX idx_display_order (display_order),
        INDEX idx_created_at (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";
    $pdo->exec($sql);

    // Check for missing columns in services (like display_order)
    $stmt = $pdo->query("SHOW COLUMNS FROM services LIKE 'display_order'");
    if (!$stmt->fetch()) {
        $pdo->exec("ALTER TABLE services ADD COLUMN display_order INT DEFAULT 0 AFTER status");
        echo "Added 'display_order' to 'services'.\n";
    }
    
    // Add SEO columns to services
    $seoColumns = [
        'seo_title' => "VARCHAR(255)",
        'meta_description' => "TEXT",
        'focus_keywords' => "VARCHAR(500)",
        'slug' => "VARCHAR(255)",
        'canonical_url' => "VARCHAR(500)",
        'no_index' => "TINYINT(1) DEFAULT 0",
        'og_image' => "VARCHAR(500)"
    ];
    
    foreach ($seoColumns as $column => $type) {
        $stmt = $pdo->query("SHOW COLUMNS FROM services LIKE '$column'");
        if (!$stmt->fetch()) {
            $pdo->exec("ALTER TABLE services ADD COLUMN $column $type");
            echo "Added '$column' to 'services'.\n";
        }
    }
    echo "Table 'services' is ready.\n\n";

    // 3. Products Table
    echo "Syncing 'products' table...\n";
    $sql = "CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        icon_id VARCHAR(100) DEFAULT 'ShoppingBag',
        name VARCHAR(255) NOT NULL,
        solution TEXT,
        button_text VARCHAR(100),
        button_link VARCHAR(255),
        price VARCHAR(50),
        status ENUM('active', 'inactive') DEFAULT 'active',
        display_order INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_status (status),
        INDEX idx_display_order (display_order),
        INDEX idx_created_at (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";
    $pdo->exec($sql);

    // Check for missing columns in products
    $stmt = $pdo->query("SHOW COLUMNS FROM products LIKE 'display_order'");
    if (!$stmt->fetch()) {
        $pdo->exec("ALTER TABLE products ADD COLUMN display_order INT DEFAULT 0 AFTER status");
        echo "Added 'display_order' to 'products'.\n";
    }
    
    // Add SEO columns to products
    foreach ($seoColumns as $column => $type) {
        $stmt = $pdo->query("SHOW COLUMNS FROM products LIKE '$column'");
        if (!$stmt->fetch()) {
            $pdo->exec("ALTER TABLE products ADD COLUMN $column $type");
            echo "Added '$column' to 'products'.\n";
        }
    }
    echo "Table 'products' is ready.\n\n";

    // 4. Leads Table (for contact form)
    echo "Syncing 'leads' table...\n";
    $sql = "CREATE TABLE IF NOT EXISTS leads (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        message TEXT,
        page_source VARCHAR(255),
        status ENUM('new', 'contacted', 'resolved') DEFAULT 'new',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";
    $pdo->exec($sql);
    echo "Table 'leads' is ready.\n\n";

    // 5. Cards Table (unified storage for various blocks, like blogs)
    echo "Syncing 'cards' table...\n";
    $sql = "CREATE TABLE IF NOT EXISTS cards (
        id INT AUTO_INCREMENT PRIMARY KEY,
        type VARCHAR(50) NOT NULL,
        title VARCHAR(255) NOT NULL,
        content TEXT,
        image VARCHAR(255),
        icon_id VARCHAR(100),
        is_highlight TINYINT(1) DEFAULT 0,
        status ENUM('active', 'inactive') DEFAULT 'active',
        display_order INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_type (type),
        INDEX idx_status (status),
        INDEX idx_display_order (display_order)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";
    $pdo->exec($sql);

    // Check for missing columns in cards
    $stmt = $pdo->query("SHOW COLUMNS FROM cards LIKE 'display_order'");
    if (!$stmt->fetch()) {
        $pdo->exec("ALTER TABLE cards ADD COLUMN display_order INT DEFAULT 0 AFTER status");
        echo "Added 'display_order' to 'cards'.\n";
    }
    
    // Add SEO columns to cards
    foreach ($seoColumns as $column => $type) {
        $stmt = $pdo->query("SHOW COLUMNS FROM cards LIKE '$column'");
        if (!$stmt->fetch()) {
            $pdo->exec("ALTER TABLE cards ADD COLUMN $column $type");
            echo "Added '$column' to 'cards'.\n";
        }
    }
    echo "Table 'cards' is ready.\n\n";

    // 6. Pages SEO Table (for static/main pages like Home, Services, etc.)
    echo "Syncing 'pages_seo' table...\n";
    $sql = "CREATE TABLE IF NOT EXISTS pages_seo (
        id INT AUTO_INCREMENT PRIMARY KEY,
        page_identifier VARCHAR(100) NOT NULL UNIQUE,
        seo_title VARCHAR(255),
        meta_description TEXT,
        focus_keywords TEXT,
        slug VARCHAR(255),
        canonical_url VARCHAR(255),
        no_index TINYINT(1) DEFAULT 0,
        schema_type VARCHAR(50) DEFAULT 'WebPage',
        schema_data TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_page_identifier (page_identifier)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";
    $pdo->exec($sql);
    
    // Add schema columns if missing
    $stmt = $pdo->query("SHOW COLUMNS FROM pages_seo LIKE 'schema_type'");
    if (!$stmt->fetch()) {
        $pdo->exec("ALTER TABLE pages_seo ADD COLUMN schema_type VARCHAR(50) DEFAULT 'WebPage'");
        echo "Added 'schema_type' to 'pages_seo'.\n";
    }
    $stmt = $pdo->query("SHOW COLUMNS FROM pages_seo LIKE 'schema_data'");
    if (!$stmt->fetch()) {
        $pdo->exec("ALTER TABLE pages_seo ADD COLUMN schema_data TEXT");
        echo "Added 'schema_data' to 'pages_seo'.\n";
    }
    echo "Table 'pages_seo' is ready.\n\n";

    // Helper function to add SEO columns if missing
    function addSeoColumns($pdo, $table) {
        $columns = [
            'seo_title' => "VARCHAR(255)",
            'meta_description' => "TEXT",
            'focus_keywords' => "TEXT",
            'slug' => "VARCHAR(255)",
            'canonical_url' => "VARCHAR(255)",
            'no_index' => "TINYINT(1) DEFAULT 0",
            'schema_type' => "VARCHAR(50) DEFAULT 'WebPage'",
            'schema_data' => "TEXT"
        ];
        
        foreach ($columns as $col => $def) {
            $stmt = $pdo->query("SHOW COLUMNS FROM $table LIKE '$col'");
            if (!$stmt->fetch()) {
                $pdo->exec("ALTER TABLE $table ADD COLUMN $col $def");
                echo "Added '$col' to '$table'.\n";
            }
        }
    }

    // Add SEO columns to Item tables
    echo "Checking SEO columns for 'services'...\n";
    addSeoColumns($pdo, 'services');
    // Set default schema_type for services
    $pdo->exec("UPDATE services SET schema_type = 'Service' WHERE schema_type IS NULL OR schema_type = 'WebPage'");
    
    echo "Checking SEO columns for 'products'...\n";
    addSeoColumns($pdo, 'products');
    // Set default schema_type for products
    $pdo->exec("UPDATE products SET schema_type = 'Product' WHERE schema_type IS NULL OR schema_type = 'WebPage'");

    echo "Checking SEO columns for 'cards'...\n"; // Used for Blogs
    addSeoColumns($pdo, 'cards');
    // Set default schema_type for blog cards
    $pdo->exec("UPDATE cards SET schema_type = 'Article' WHERE type = 'blog' AND (schema_type IS NULL OR schema_type = 'WebPage')");


    echo "Schema synchronization complete successfully.";

} catch (PDOException $e) {
    http_response_code(500);
    echo "Error during synchronization: " . $e->getMessage();
}
?>
