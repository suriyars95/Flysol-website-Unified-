<?php
require_once 'db_config.php';

try {
    $results = [];

    // 1. Media Library
    $stmt = $pdo->query("SELECT * FROM media_library");
    $results['media_library'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 2. Services
    $stmt = $pdo->query("SELECT id, title, icon_id FROM services");
    $results['services'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 3. Products
    $stmt = $pdo->query("SELECT id, name, icon_id FROM products");
    $results['products'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 4. Cards (Blogs/Case studies in old schema)
    $stmt = $pdo->query("SELECT id, title, image, type FROM cards");
    $results['cards'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 5. Case Studies (New schema)
    $stmt = $pdo->query("SELECT id, title, image FROM case_studies");
    $results['case_studies'] = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($results, JSON_PRETTY_PRINT);

} catch (PDOException $e) {
    echo json_encode(["error" => $e->getMessage()]);
}
?>
