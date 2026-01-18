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

// Using $_POST because we expect multipart/form-data for image upload
$title = isset($_POST['title']) ? $_POST['title'] : '';
$description = isset($_POST['description']) ? $_POST['description'] : '';
$content = isset($_POST['content']) ? $_POST['content'] : '';
$status = isset($_POST['status']) ? $_POST['status'] : 'active';
$icon = isset($_POST['icon']) ? $_POST['icon'] : 'Code';

if (!empty($title)) {
    try {
        $imageUrl = '';
        
        // Handle Image Upload
        if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
            $file = $_FILES['image'];
            $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
            $filename = 'cs_' . time() . '_' . rand(1000, 9999) . '.' . $extension;
            
            $uploadDir = __DIR__ . '/../public/case-studies/';
            if (!file_exists($uploadDir)) {
                mkdir($uploadDir, 0755, true);
            }
            
            $targetPath = $uploadDir . $filename;
            if (move_uploaded_file($file['tmp_name'], $targetPath)) {
                $imageUrl = '/case-studies/' . $filename;
                
                // Copy to website public directory as well
                $websiteDir = 'D:/Projects_company/Flysol-Technology-main/public/case-studies/';
                if (!file_exists($websiteDir)) {
                    mkdir($websiteDir, 0755, true);
                }
                copy($targetPath, $websiteDir . $filename);
            }
        }

        $query = "INSERT INTO case_studies (title, icon, description, image, content, status) 
                  VALUES (:title, :icon, :description, :image, :content, :status)";
        
        $stmt = $pdo->prepare($query);
        
        $stmt->bindParam(":title", $title);
        $stmt->bindParam(":icon", $icon);
        $stmt->bindParam(":description", $description);
        $stmt->bindParam(":image", $imageUrl);
        $stmt->bindParam(":content", $content);
        $stmt->bindParam(":status", $status);
        
        if ($stmt->execute()) {
            http_response_code(201);
            echo json_encode(array(
                "message" => "Case study created successfully.",
                "id" => $pdo->lastInsertId(),
                "image" => $imageUrl
            ));
        } else {
            http_response_code(503);
            echo json_encode(array("message" => "Unable to create case study."));
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(array("message" => "Database error: " . $e->getMessage()));
    }
} else {
    http_response_code(400);
    echo json_encode(array("message" => "Incomplete data. Title is required."));
}
?>
