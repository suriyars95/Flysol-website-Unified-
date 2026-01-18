<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'db_config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(array("message" => "Method not allowed"));
    exit();
}

// Check if file was uploaded
if (!isset($_FILES['icon']) || $_FILES['icon']['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(array("message" => "No file uploaded or upload error"));
    exit();
}

$file = $_FILES['icon'];
$iconName = isset($_POST['icon_name']) ? trim($_POST['icon_name']) : '';

// Validate icon name
if (empty($iconName)) {
    http_response_code(400);
    echo json_encode(array("message" => "Icon name is required"));
    exit();
}

// Validate file type
$fileType = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
if ($fileType !== 'svg') {
    http_response_code(400);
    echo json_encode(array("message" => "Only SVG files are allowed"));
    exit();
}

// Validate file size (max 100KB)
if ($file['size'] > 102400) {
    http_response_code(400);
    echo json_encode(array("message" => "File size must be less than 100KB"));
    exit();
}

// Read and sanitize SVG content
$svgContent = file_get_contents($file['tmp_name']);

// Basic SVG sanitization - remove script tags and event handlers
$svgContent = preg_replace('/<script\b[^>]*>(.*?)<\/script>/is', '', $svgContent);
$svgContent = preg_replace('/on\w+\s*=\s*["\'].*?["\']/i', '', $svgContent);

// Validate it's actually SVG
if (strpos($svgContent, '<svg') === false) {
    http_response_code(400);
    echo json_encode(array("message" => "Invalid SVG file"));
    exit();
}

try {
    // Generate unique filename
    $filename = preg_replace('/[^a-z0-9_-]/i', '_', $iconName) . '_' . time() . '.svg';
    $uploadDir = __DIR__ . '/../public/icons/';
    $filePath = $uploadDir . $filename;
    
    // Ensure directory exists
    if (!file_exists($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }
    
    // Save sanitized SVG
    if (file_put_contents($filePath, $svgContent) === false) {
        throw new Exception("Failed to save file");
    }
    
    // Also copy to main website public directory
    $websiteDir = 'D:/Projects_company/Flysol-Technology-main/public/icons/';
    if (!file_exists($websiteDir)) {
        mkdir($websiteDir, 0755, true);
    }
    copy($filePath, $websiteDir . $filename);
    
    // Save to database
    $relativePath = '/icons/' . $filename;
    $query = "INSERT INTO icon_assets (icon_name, svg_path) VALUES (:icon_name, :svg_path)";
    $stmt = $pdo->prepare($query);
    $stmt->bindParam(":icon_name", $iconName);
    $stmt->bindParam(":svg_path", $relativePath);
    
    if ($stmt->execute()) {
        http_response_code(201);
        echo json_encode(array(
            "message" => "Icon uploaded successfully",
            "id" => $pdo->lastInsertId(),
            "icon_name" => $iconName,
            "svg_path" => $relativePath
        ));
    } else {
        // Delete file if database insert fails
        unlink($filePath);
        http_response_code(503);
        echo json_encode(array("message" => "Failed to save icon to database"));
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(array("message" => "Error: " . $e->getMessage()));
}
?>
