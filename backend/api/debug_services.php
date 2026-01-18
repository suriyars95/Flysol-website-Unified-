<?php
require_once 'db_config.php';

try {
    $stmt = $pdo->query("SELECT * FROM services");
    $services = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo "Count: " . count($services) . "\n";
    print_r($services);
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage();
}
?>
