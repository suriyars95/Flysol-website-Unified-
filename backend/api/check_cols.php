<?php
require_once 'db_config.php';
try {
    $stmt = $pdo->query("SHOW COLUMNS FROM home_hero");
    $cols = $stmt->fetchAll(PDO::FETCH_COLUMN);
    echo "Columns: " . implode(", ", $cols) . "\n";
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage();
}
?>
