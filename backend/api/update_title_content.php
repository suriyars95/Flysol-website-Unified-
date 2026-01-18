<?php
require_once 'db_config.php';

try {
    // Check if we have an active hero
    $check = $pdo->query("SELECT id FROM home_hero WHERE status = 'active' LIMIT 1");
    $hero = $check->fetch();

    $newTitle = "Your Digital Partner\nfor your Digital Growth.";

    if ($hero) {
        $stmt = $pdo->prepare("UPDATE home_hero SET title = :title WHERE id = :id");
        $stmt->execute([':title' => $newTitle, ':id' => $hero['id']]);
        echo "Updated existing active hero (ID: " . $hero['id'] . ") with new title.\n";
    } else {
        // Create new
        $stmt = $pdo->prepare("INSERT INTO home_hero (title, badge_text, status) VALUES (:title, 'Welcome', 'active')");
        $stmt->execute([':title' => $newTitle]);
        echo "Created new active hero with title.\n";
    }

} catch (PDOException $e) {
    echo "Error: " . $e->getMessage();
}
?>
