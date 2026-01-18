<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once 'db_config.php';

try {
    // 1. Total Visitors
    $analytics = $pdo->query("SELECT metric_value FROM analytics WHERE metric_name = 'total_visitors'")->fetch();
    $totalVisitors = $analytics['metric_value'] ?? "0";

    // 2. Form Leads
    $leads = $pdo->query("SELECT COUNT(*) as count FROM leads")->fetch();
    $formLeads = $leads['count'] ?? 0;

    // 3. Content Health
    // Blogs
    $blogsStats = $pdo->query("SELECT status, COUNT(*) as count FROM cards WHERE type = 'blog' GROUP BY status")->fetchAll();
    $publishedBlogs = 0;
    $draftBlogs = 0;
    foreach ($blogsStats as $stat) {
        if ($stat['status'] === 'active') $publishedBlogs += $stat['count'];
        else $draftBlogs += $stat['count'];
    }

    // Services
    $servicesStats = $pdo->query("SELECT status, COUNT(*) as count FROM services GROUP BY status")->fetchAll();
    $activeServices = 0;
    $inactiveServices = 0;
    foreach ($servicesStats as $stat) {
        if ($stat['status'] === 'active') $activeServices += $stat['count'];
        else $inactiveServices += $stat['count'];
    }

    $totalPublished = $publishedBlogs + $activeServices;
    $totalDrafts = $draftBlogs + $inactiveServices;
    $totalItems = $totalPublished + $totalDrafts;
    $healthScore = $totalItems > 0 ? round(($totalPublished / $totalItems) * 100) : 0;

    echo json_encode([
        'totalVisitors' => $totalVisitors,
        'formLeads' => $formLeads,
        'contentHealth' => [
            'published' => $totalPublished,
            'drafts' => $totalDrafts,
            'score' => $healthScore
        ],
        'activePosts' => $publishedBlogs
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
