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

if (!$data) {
    http_response_code(400);
    echo json_encode(["message" => "Invalid input data."]);
    exit();
}

try {
    // Check if record exists
    $check = $pdo->query("SELECT COUNT(*) FROM seo_settings")->fetchColumn();
    
    if ($check > 0) {
        $query = "UPDATE seo_settings SET 
            site_title = :site_title,
            meta_description = :meta_description,
            keywords = :keywords,
            og_image_url = :og_image_url,
            canonical_url = :canonical_url,
            gsc_code = :gsc_code,
            bing_code = :bing_code
            WHERE id = 1";
    } else {
        $query = "INSERT INTO seo_settings (id, site_title, meta_description, keywords, og_image_url, canonical_url, gsc_code, bing_code)
            VALUES (1, :site_title, :meta_description, :keywords, :og_image_url, :canonical_url, :gsc_code, :bing_code)";
    }

    $stmt = $pdo->prepare($query);
    $stmt->execute([
        ':site_title' => $data->site_title ?? '',
        ':meta_description' => $data->meta_description ?? '',
        ':keywords' => $data->keywords ?? '',
        ':og_image_url' => $data->og_image_url ?? '',
        ':canonical_url' => $data->canonical_url ?? '',
        ':gsc_code' => $data->gsc_code ?? '',
        ':bing_code' => $data->bing_code ?? ''
    ]);

    http_response_code(200);
    echo json_encode(["message" => "SEO settings updated successfully!"]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["message" => "Database error: " . $e->getMessage()]);
}
?>
