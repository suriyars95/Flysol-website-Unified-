CREATE TABLE IF NOT EXISTS seo_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    site_title VARCHAR(255) NOT NULL,
    meta_description TEXT,
    keywords TEXT,
    og_image_url TEXT,
    canonical_url VARCHAR(255),
    gsc_code VARCHAR(255),
    bing_code VARCHAR(255),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert a default row if not exists
INSERT INTO seo_settings (id, site_title, meta_description)
SELECT 1, 'Flysol Technology', 'Best IT & Software Solutions'
WHERE NOT EXISTS (SELECT 1 FROM seo_settings WHERE id = 1);
