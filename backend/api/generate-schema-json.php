<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once 'db_config.php';

try {
    $type = $_GET['type'] ?? 'page';
    $id = $_GET['id'] ?? null;
    
    // Get base URL from sitemap settings
    $stmt = $pdo->query("SELECT base_url FROM sitemap_settings LIMIT 1");
    $settings = $stmt->fetch(PDO::FETCH_ASSOC);
    $baseUrl = $settings['base_url'] ?? 'https://example.com';
    $baseUrl = rtrim($baseUrl, '/');
    
    $schema = null;
    
    switch ($type) {
        case 'page':
            // Get page SEO data
            $stmt = $pdo->prepare("SELECT * FROM pages_seo WHERE page_identifier = ?");
            $stmt->execute([$id]);
            $data = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($data) {
                $schema = [
                    "@context" => "https://schema.org",
                    "@type" => $data['schema_type'] ?? "WebPage",
                    "name" => $data['seo_title'] ?? "Page",
                    "description" => $data['meta_description'] ?? "",
                    "url" => $data['canonical_url'] ?: $baseUrl . '/' . ($data['slug'] ?? $id)
                ];
                
                if ($data['og_image']) {
                    $schema["image"] = $data['og_image'];
                }
            }
            break;
            
        case 'service':
            // Get service data
            $stmt = $pdo->prepare("SELECT * FROM services WHERE id = ? AND status = 'active'");
            $stmt->execute([$id]);
            $data = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($data) {
                $schema = [
                    "@context" => "https://schema.org",
                    "@type" => $data['schema_type'] ?? "Service",
                    "name" => $data['seo_title'] ?: $data['title'],
                    "description" => $data['meta_description'] ?: $data['description'],
                    "provider" => [
                        "@type" => "Organization",
                        "name" => "Flysol Technology",
                        "url" => $baseUrl
                    ],
                    "areaServed" => "Worldwide",
                    "serviceType" => "IT Services"
                ];
                
                if ($data['slug']) {
                    $schema["url"] = $baseUrl . '/services/' . $data['slug'];
                }
                
                if ($data['og_image']) {
                    $schema["image"] = $data['og_image'];
                }
            }
            break;
            
        case 'product':
            // Get product data
            $stmt = $pdo->prepare("SELECT * FROM products WHERE id = ? AND status = 'active'");
            $stmt->execute([$id]);
            $data = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($data) {
                $schemaType = $data['schema_type'] ?? "Product";
                $schema = [
                    "@context" => "https://schema.org",
                    "@type" => $schemaType,
                    "name" => $data['seo_title'] ?: $data['name'],
                    "description" => $data['meta_description'] ?: $data['solution']
                ];
                
                if ($schemaType === "Product") {
                    $schema["brand"] = [
                        "@type" => "Brand",
                        "name" => "Flysol Technology"
                    ];
                    
                    if ($data['price']) {
                        $schema["offers"] = [
                            "@type" => "Offer",
                            "price" => $data['price'],
                            "priceCurrency" => "USD",
                            "availability" => "https://schema.org/InStock"
                        ];
                    }
                } elseif ($schemaType === "SoftwareApplication") {
                    $schema["applicationCategory"] = "BusinessApplication";
                    $schema["operatingSystem"] = "Web";
                }
                
                if ($data['slug']) {
                    $schema["url"] = $baseUrl . '/products/' . $data['slug'];
                }
                
                if ($data['og_image']) {
                    $schema["image"] = $data['og_image'];
                }
            }
            break;
            
        case 'blog':
            // Get blog post data
            $stmt = $pdo->prepare("SELECT * FROM cards WHERE id = ? AND type = 'blog' AND status = 'active'");
            $stmt->execute([$id]);
            $data = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($data) {
                $schema = [
                    "@context" => "https://schema.org",
                    "@type" => $data['schema_type'] ?? "Article",
                    "headline" => $data['seo_title'] ?: $data['title'],
                    "description" => $data['meta_description'] ?: substr(strip_tags($data['content']), 0, 160),
                    "author" => [
                        "@type" => "Organization",
                        "name" => "Flysol Technology"
                    ],
                    "publisher" => [
                        "@type" => "Organization",
                        "name" => "Flysol Technology",
                        "logo" => [
                            "@type" => "ImageObject",
                            "url" => $baseUrl . "/logo.png"
                        ]
                    ]
                ];
                
                if ($data['created_at']) {
                    $schema["datePublished"] = date('Y-m-d', strtotime($data['created_at']));
                }
                
                if ($data['updated_at']) {
                    $schema["dateModified"] = date('Y-m-d', strtotime($data['updated_at']));
                }
                
                if ($data['slug']) {
                    $schema["url"] = $baseUrl . '/blog/' . $data['slug'];
                }
                
                if ($data['image'] || $data['og_image']) {
                    $schema["image"] = $data['og_image'] ?: $data['image'];
                }
            }
            break;
    }
    
    if ($schema) {
        echo json_encode([
            'success' => true,
            'schema' => $schema
        ], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'No data found for the specified type and ID'
        ]);
    }
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Database error: ' . $e->getMessage()
    ]);
}
?>
