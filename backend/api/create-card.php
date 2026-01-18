<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'db_config.php';

// Handle both JSON and Multipart/Form-Data
$data = null;
$content_type = isset($_SERVER['CONTENT_TYPE']) ? $_SERVER['CONTENT_TYPE'] : '';

if (strpos($content_type, 'application/json') !== false) {
    $data = json_decode(file_get_contents("php://input"));
} else {
    // Assume multipart/form-data
    $data = (object)$_POST;
}

if (!empty($data->title) && !empty($data->type)) {
    try {
        $image_path = !empty($data->image) ? $data->image : '';

        // Handle File Upload
        if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
            $file = $_FILES['image'];
            $file_name = time() . '_' . basename($file['name']);
            $file_name = preg_replace("/[^a-zA-Z0-9._-]/", "_", $file_name);
            
            $sub_dir = $data->type === 'blog' ? 'blog' : 'cards';
            $relative_path = "/$sub_dir/" . $file_name;
            
            // Paths for both admin and main website
            $target_dirs = [
                __DIR__ . "/../public/$sub_dir/",
                "D:/Projects_company/Flysol-Technology-main/public/$sub_dir/"
            ];

            foreach ($target_dirs as $dir) {
                if (!file_exists($dir)) {
                    mkdir($dir, 0777, true);
                }
            }

            if (move_uploaded_file($file['tmp_name'], $target_dirs[0] . $file_name)) {
                // Copy to website directory as well
                copy($target_dirs[0] . $file_name, $target_dirs[1] . $file_name);
                $image_path = $relative_path;
            }
        }

        $query = "INSERT INTO cards (
            type, title, content, image, icon_id, is_highlight, status,
            seo_title, meta_description, focus_keywords, slug, canonical_url, no_index
        ) VALUES (
            :type, :title, :content, :image, :icon_id, :is_highlight, :status,
            :seo_title, :meta_description, :focus_keywords, :slug, :canonical_url, :no_index
        )";
        
        $stmt = $pdo->prepare($query);
        
        $status = !empty($data->status) ? $data->status : 'active';
        $content = !empty($data->content) ? $data->content : '';
        $icon_id = !empty($data->icon_id) ? $data->icon_id : 'Code';
        $is_highlight = isset($data->is_highlight) ? (int)$data->is_highlight : 0;
        
        // SEO Fields
        $seo_title = !empty($data->seo_title) ? $data->seo_title : null;
        $meta_description = !empty($data->meta_description) ? $data->meta_description : null;
        $focus_keywords = !empty($data->focus_keywords) ? $data->focus_keywords : null;
        $slug = !empty($data->slug) ? $data->slug : null;
        $canonical_url = !empty($data->canonical_url) ? $data->canonical_url : null;
        $no_index = isset($data->no_index) ? (int)$data->no_index : 0;
        
        $stmt->bindParam(":type", $data->type);
        $stmt->bindParam(":title", $data->title);
        $stmt->bindParam(":content", $content);
        $stmt->bindParam(":image", $image_path);
        $stmt->bindParam(":icon_id", $icon_id);
        $stmt->bindParam(":is_highlight", $is_highlight);
        $stmt->bindParam(":status", $status);
        
        $stmt->bindParam(":seo_title", $seo_title);
        $stmt->bindParam(":meta_description", $meta_description);
        $stmt->bindParam(":focus_keywords", $focus_keywords);
        $stmt->bindParam(":slug", $slug);
        $stmt->bindParam(":canonical_url", $canonical_url);
        $stmt->bindParam(":no_index", $no_index);
        
        if ($stmt->execute()) {
            http_response_code(201);
            echo json_encode(array("message" => "Card created successfully.", "id" => $pdo->lastInsertId(), "image" => $image_path));
        } else {
            http_response_code(503);
            echo json_encode(array("message" => "Unable to create card."));
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(array("message" => "Database error: " . $e->getMessage()));
    }
} else {
    http_response_code(400);
    echo json_encode(array("message" => "Incomplete data. Title and type are required."));
}
?>
