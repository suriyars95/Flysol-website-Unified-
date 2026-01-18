-- ============================================
-- About Page Content Table
-- ============================================

CREATE TABLE IF NOT EXISTS about_content (
    id INT AUTO_INCREMENT PRIMARY KEY,
    badge_text VARCHAR(255) DEFAULT 'About Flysol Tech',
    title TEXT NOT NULL,
    description TEXT,
    points JSON, -- Store features as JSON array
    stats JSON,  -- Store statistics as JSON array/object
    status ENUM('active', 'inactive') DEFAULT 'inactive',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert initial sample data matched to current About.jsx contents
INSERT INTO about_content (badge_text, title, description, points, stats, status) VALUES
(
    'About Flysol Tech', 
    'We Build [g]Future-Ready[/g]\nDigital Solutions', 
    'Flysol Tech is a forward-thinking technology partner dedicated to transforming businesses through innovation. We don\'t just write code; we engineer digital experiences that drive growth, efficiency, and scalability.',
    '["Custom Software Development", "Enterprise-Grade Security", "Scalable Cloud Architecture", "AI-Powered Optimization"]',
    '[{"label": "Years of Excellence", "value": "5+"}, {"label": "Client Satisfaction", "value": "100%"}, {"label": "Projects Delivered", "value": "50+"}, {"label": "Experts On Team", "value": "15+"}]',
    'active'
);
