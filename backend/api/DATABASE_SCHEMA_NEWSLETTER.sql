-- Subscribers Table
CREATE TABLE IF NOT EXISTS subscribers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    status ENUM('active', 'unsubscribed') DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Newsletter Logs Table
CREATE TABLE IF NOT EXISTS newsletter_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    subject VARCHAR(255) NOT NULL,
    message_body TEXT,
    type ENUM('newsletter', 'blog', 'message') DEFAULT 'newsletter',
    recipient_count INT DEFAULT 0,
    sent_by_user_id INT, -- Optional, if we track admin ID
    sent_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
