<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

require_once 'db_config.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['page_identifier'])) {
    echo json_encode(['success' => false, 'error' => 'Page identifier is required']);
    exit;
}

try {
    // Check if exists
    $stmt = $pdo->prepare("SELECT id FROM pages_seo WHERE page_identifier = ?");
    $stmt->execute([$data['page_identifier']]);
    $exists = $stmt->fetch();

    if ($exists) {
        $sql = "UPDATE pages_seo SET 
            seo_title = :seo_title,
            meta_description = :meta_description,
            focus_keywords = :focus_keywords,
            slug = :slug,
            canonical_url = :canonical_url,
            no_index = :no_index
            WHERE page_identifier = :page_identifier";
    } else {
        $sql = "INSERT INTO pages_seo (
            page_identifier, seo_title, meta_description, focus_keywords, slug, canonical_url, no_index
        ) VALUES (
            :page_identifier, :seo_title, :meta_description, :focus_keywords, :slug, :canonical_url, :no_index
        )";
    }

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':page_identifier' => $data['page_identifier'],
        ':seo_title' => $data['seo_title'] ?? '',
        ':meta_description' => $data['meta_description'] ?? '',
        ':focus_keywords' => $data['focus_keywords'] ?? '',
        ':slug' => $data['slug'] ?? '',
        ':canonical_url' => $data['canonical_url'] ?? '',
        ':no_index' => isset($data['no_index']) ? (int)$data['no_index'] : 0
    ]);

    echo json_encode(['success' => true, 'message' => 'Page SEO updated successfully']);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
}
?>
