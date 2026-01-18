<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once 'db_config.php';

$page_identifier = isset($_GET['page']) ? $_GET['page'] : '';

if (!$page_identifier) {
    echo json_encode(['success' => false, 'error' => 'Page identifier is required']);
    exit;
}

try {
    $stmt = $pdo->prepare("SELECT * FROM pages_seo WHERE page_identifier = ?");
    $stmt->execute([$page_identifier]);
    $seo = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($seo) {
        $seo['success'] = true;
        echo json_encode($seo);
    } else {
        // Return default/empty structure if not found
        echo json_encode([
            'success' => true,
            'page_identifier' => $page_identifier,
            'seo_title' => '',
            'meta_description' => '',
            'focus_keywords' => '',
            'slug' => '',
            'canonical_url' => '',
            'no_index' => 0
        ]);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
}
?>
