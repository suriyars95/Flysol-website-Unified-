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

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->id) && !empty($data->name)) {
    try {
        $query = "UPDATE products SET 
                    icon_id = :icon_id,
                    name = :name,
                    solution = :solution,
                    button_text = :button_text,
                    button_link = :button_link,
                    price = :price,
                    status = :status,
                    seo_title = :seo_title,
                    meta_description = :meta_description,
                    focus_keywords = :focus_keywords,
                    slug = :slug,
                    canonical_url = :canonical_url,
                    no_index = :no_index
                  WHERE id = :id";
        
        $stmt = $pdo->prepare($query);
        
        $icon_id = !empty($data->icon_id) ? $data->icon_id : 'ShoppingBag';
        $solution = !empty($data->solution) ? $data->solution : '';
        $button_text = !empty($data->button_text) ? $data->button_text : '';
        $button_link = !empty($data->button_link) ? $data->button_link : '';
        $price = !empty($data->price) ? $data->price : '';
        $status = !empty($data->status) ? $data->status : 'active';

        // SEO Fields
        $seo_title = !empty($data->seo_title) ? $data->seo_title : null;
        $meta_description = !empty($data->meta_description) ? $data->meta_description : null;
        $focus_keywords = !empty($data->focus_keywords) ? $data->focus_keywords : null;
        $slug = !empty($data->slug) ? $data->slug : null;
        $canonical_url = !empty($data->canonical_url) ? $data->canonical_url : null;
        $no_index = isset($data->no_index) ? (int)$data->no_index : 0;
        
        $stmt->bindParam(":icon_id", $icon_id);
        $stmt->bindParam(":name", $data->name);
        $stmt->bindParam(":solution", $solution);
        $stmt->bindParam(":button_text", $button_text);
        $stmt->bindParam(":button_link", $button_link);
        $stmt->bindParam(":price", $price);
        $stmt->bindParam(":status", $status);

        $stmt->bindParam(":seo_title", $seo_title);
        $stmt->bindParam(":meta_description", $meta_description);
        $stmt->bindParam(":focus_keywords", $focus_keywords);
        $stmt->bindParam(":slug", $slug);
        $stmt->bindParam(":canonical_url", $canonical_url);
        $stmt->bindParam(":no_index", $no_index);
        $stmt->bindParam(":id", $data->id);
        
        if ($stmt->execute()) {
            echo json_encode(array("message" => "Product updated successfully."));
        } else {
            http_response_code(503);
            echo json_encode(array("message" => "Unable to update product."));
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(array("message" => "Database error: " . $e->getMessage()));
    }
} else {
    http_response_code(400);
    echo json_encode(array("message" => "Incomplete data. ID and name are required."));
}
?>
