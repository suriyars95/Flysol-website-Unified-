-- ============================================
-- Why Flysol Tech Section Content Table
-- ============================================

CREATE TABLE IF NOT EXISTS why_flysol_content (
    id INT AUTO_INCREMENT PRIMARY KEY,
    badge_text VARCHAR(255) DEFAULT 'Why Flysol Tech?',
    title TEXT NOT NULL,
    description TEXT,
    stats JSON,    -- Store metrics like Retention Rate, Clients
    reasons JSON,  -- Store the 4 reason cards (icon, title, desc)
    status ENUM('active', 'inactive') DEFAULT 'inactive',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert initial sample data matched to current WhyChooseUs.jsx contents
INSERT INTO why_flysol_content (badge_text, title, description, stats, reasons, status) VALUES
(
    'Why Flysol Tech?', 
    'Your Partner for \n[g]Digital Excellence[/g]', 
    'In a rapidly evolving digital landscape, you need a partner who understands not just technology, but business. We deliver solutions that are robust, scalable, and designed for growth.',
    '[{"label": "Retention Rate", "value": "98%"}, {"label": "Enterprise Clients", "value": "50+"}]',
    '[
        {"icon": "Users", "title": "Expert Team", "description": "A dedicated team of senior developers and architects ready to tackle complex challenges."},
        {"icon": "Rocket", "title": "Modern Tech", "description": "We leverage the latest frameworks and tools to ensure your solution is future-proof."},
        {"icon": "ShieldCheck", "title": "Security First", "description": "Enterprise-grade security standards integrated into every layer of development."},
        {"icon": "Clock", "title": "24/7 Support", "description": "Round-the-clock technical support to keep your business running smoothly without interruption."}
    ]',
    'active'
);
