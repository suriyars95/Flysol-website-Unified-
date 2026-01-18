<?php
// Helper function to regenerate sitemap
// This file is included by content APIs when auto-regenerate is enabled

function regenerateSitemap($pdo) {
    try {
        // Get sitemap settings
        $stmt = $pdo->query("SELECT base_url FROM sitemap_settings LIMIT 1");
        $settings = $stmt->fetch(PDO::FETCH_ASSOC);
        $baseUrl = $settings['base_url'] ?? 'https://example.com';
        $baseUrl = rtrim($baseUrl, '/');
        
        // Start XML
        $xml = '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
        $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
        
        $today = date('Y-m-d');
        
        // Static pages
        $staticPages = [
            ['loc' => '/', 'priority' => '1.0', 'changefreq' => 'daily'],
            ['loc' => '/services', 'priority' => '0.9', 'changefreq' => 'weekly'],
            ['loc' => '/products', 'priority' => '0.9', 'changefreq' => 'weekly'],
            ['loc' => '/blog', 'priority' => '0.9', 'changefreq' => 'weekly'],
            ['loc' => '/case-studies', 'priority' => '0.9', 'changefreq' => 'weekly'],
            ['loc' => '/contact', 'priority' => '0.9', 'changefreq' => 'monthly'],
            ['loc' => '/about', 'priority' => '0.8', 'changefreq' => 'monthly'],
        ];
        
        foreach ($staticPages as $page) {
            $xml .= "  <url>\n";
            $xml .= "    <loc>" . htmlspecialchars($baseUrl . $page['loc']) . "</loc>\n";
            $xml .= "    <lastmod>$today</lastmod>\n";
            $xml .= "    <changefreq>{$page['changefreq']}</changefreq>\n";
            $xml .= "    <priority>{$page['priority']}</priority>\n";
            $xml .= "  </url>\n";
        }
        
        // Active Services
        $stmt = $pdo->query("SELECT slug, updated_at FROM services WHERE status = 'active' AND slug IS NOT NULL AND slug != ''");
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            $lastmod = $row['updated_at'] ? date('Y-m-d', strtotime($row['updated_at'])) : $today;
            $xml .= "  <url>\n";
            $xml .= "    <loc>" . htmlspecialchars($baseUrl . '/services/' . $row['slug']) . "</loc>\n";
            $xml .= "    <lastmod>$lastmod</lastmod>\n";
            $xml .= "    <changefreq>weekly</changefreq>\n";
            $xml .= "    <priority>0.8</priority>\n";
            $xml .= "  </url>\n";
        }
        
        // Active Products
        $stmt = $pdo->query("SELECT slug, updated_at FROM products WHERE status = 'active' AND slug IS NOT NULL AND slug != ''");
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            $lastmod = $row['updated_at'] ? date('Y-m-d', strtotime($row['updated_at'])) : $today;
            $xml .= "  <url>\n";
            $xml .= "    <loc>" . htmlspecialchars($baseUrl . '/products/' . $row['slug']) . "</loc>\n";
            $xml .= "    <lastmod>$lastmod</lastmod>\n";
            $xml .= "    <changefreq>weekly</changefreq>\n";
            $xml .= "    <priority>0.8</priority>\n";
            $xml .= "  </url>\n";
        }
        
        // Active Blog Posts
        $stmt = $pdo->query("SELECT slug, updated_at FROM cards WHERE type = 'blog' AND status = 'active' AND slug IS NOT NULL AND slug != ''");
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            $lastmod = $row['updated_at'] ? date('Y-m-d', strtotime($row['updated_at'])) : $today;
            $xml .= "  <url>\n";
            $xml .= "    <loc>" . htmlspecialchars($baseUrl . '/blog/' . $row['slug']) . "</loc>\n";
            $xml .= "    <lastmod>$lastmod</lastmod>\n";
            $xml .= "    <changefreq>weekly</changefreq>\n";
            $xml .= "    <priority>0.7</priority>\n";
            $xml .= "  </url>\n";
        }
        
        // Active Case Studies
        $stmt = $pdo->query("SELECT slug, updated_at FROM case_studies WHERE status = 'active' AND slug IS NOT NULL AND slug != ''");
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            $lastmod = $row['updated_at'] ? date('Y-m-d', strtotime($row['updated_at'])) : $today;
            $xml .= "  <url>\n";
            $xml .= "    <loc>" . htmlspecialchars($baseUrl . '/case-studies/' . $row['slug']) . "</loc>\n";
            $xml .= "    <lastmod>$lastmod</lastmod>\n";
            $xml .= "    <changefreq>monthly</changefreq>\n";
            $xml .= "    <priority>0.7</priority>\n";
            $xml .= "  </url>\n";
        }
        
        $xml .= '</urlset>';
        
        // Write sitemap file
        $sitemapPath = __DIR__ . '/../public/sitemap.xml';
        $publicDir = dirname($sitemapPath);
        
        if (!is_dir($publicDir)) {
            mkdir($publicDir, 0755, true);
        }
        
        file_put_contents($sitemapPath, $xml);
        
        // Update last_generated timestamp
        $pdo->exec("UPDATE sitemap_settings SET last_generated = NOW() WHERE id = 1");
        
        return true;
    } catch (Exception $e) {
        error_log("Sitemap regeneration failed: " . $e->getMessage());
        return false;
    }
}
?>
