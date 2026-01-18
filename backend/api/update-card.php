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

if (!empty($data->id) && !empty($data->title)) {
    try {
        $image_path = !empty($data->existing_image) ? $data->existing_image : (!empty($data->image) ? $data->image : '');

        // Handle File Upload
        if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
            $file = $_FILES['image'];
            $file_name = time() . '_' . basename($file['name']);
            $file_name = preg_replace("/[^a-zA-Z0-9._-]/", "_", $file_name);
            
            // Detect type if not provided in POST (though it should be)
            $type = !empty($data->type) ? $data->type : 'cards';
            $sub_dir = $type === 'blog' ? 'blog' : 'cards';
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

        $query = "UPDATE cards SET 
                    title = :title,
                    content = :content,
                    image = :image,
                    icon_id = :icon_id,
                    is_highlight = :is_highlight,
                    status = :status,
                    seo_title = :seo_title,
                    meta_description = :meta_description,
                    focus_keywords = :focus_keywords,
                    slug = :slug,
                    canonical_url = :canonical_url,
                    no_index = :no_index";
        
        // Only update type if provided
        if (!empty($data->type)) {
            $query .= ", type = :type";
        }
        
        $query .= " WHERE id = :id";
        
        $stmt = $pdo->prepare($query);
        
        $content = !empty($data->content) ? $data->content : '';
        $icon_id = !empty($data->icon_id) ? $data->icon_id : 'Code';
        $is_highlight = isset($data->is_highlight) ? (int)$data->is_highlight : 0;
        $status = !empty($data->status) ? $data->status : 'active';

        // SEO Fields
        $seo_title = !empty($data->seo_title) ? $data->seo_title : null;
        $meta_description = !empty($data->meta_description) ? $data->meta_description : null;
        $focus_keywords = !empty($data->focus_keywords) ? $data->focus_keywords : null;
        $slug = !empty($data->slug) ? $data->slug : null;
        $canonical_url = !empty($data->canonical_url) ? $data->canonical_url : null;
        $no_index = isset($data->no_index) ? (int)$data->no_index : 0;
        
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
        $stmt->bindParam(":id", $data->id);
        
        if (!empty($data->type)) {
            $stmt->bindParam(":type", $data->type);
        }
        
        if ($stmt->execute()) {
            echo json_encode(array("message" => "Card updated successfully.", "image" => $image_path));
        } else {
            http_response_code(503);
            echo json_encode(array("message" => "Unable to update card."));
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(array("message" => "Database error: " . $e->getMessage()));
    }
} else {
    http_response_code(400);
    echo json_encode(array("message" => "Incomplete data. ID and title are required."));
}
?>
