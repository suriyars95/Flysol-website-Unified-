<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once 'db_config.php';

if (!isset($_FILES['file'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'No file provided']);
    exit;
}

$uploadDir = '../uploads/';
if (!file_exists($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

$file = $_FILES['file'];
$filename = uniqid() . '_' . basename($file['name']);
$targetPath = $uploadDir . $filename;
$publicUrl = '/uploads/' . $filename; // Relative URL

if (move_uploaded_file($file['tmp_name'], $targetPath)) {
    try {
        $stmt = $pdo->prepare("INSERT INTO media_library (public_id, url, format, width, height, size) VALUES (?, ?, ?, ?, ?, ?)");
        $ext = pathinfo($filename, PATHINFO_EXTENSION);
        $size = $file['size'];
        // Width/Height requires getimagesize or similar, skipping for simplicity or adding later
        $width = 0; 
        $height = 0;
        if (in_array($ext, ['jpg', 'jpeg', 'png', 'gif', 'webp'])) {
            list($width, $height) = getimagesize($targetPath);
        }

        $stmt->execute(['local_upload', $publicUrl, $ext, $width, $height, $size]);
        
        echo json_encode([
            'success' => true, 
            'message' => 'Image uploaded successfully', 
            'data' => [
                'url' => $publicUrl,
                'public_id' => 'local_upload',
                'format' => $ext,
                'width' => $width,
                'height' => $height,
                'bytes' => $size
            ]
        ]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
    }
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to move uploaded file']);
}
