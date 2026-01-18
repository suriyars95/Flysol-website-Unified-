<?php
try {
    $pdo = new PDO('mysql:host=localhost;dbname=flysol_cms', 'root', '');
    echo "--- products ---" . PHP_EOL;
    $stmt = $pdo->query("DESCRIBE products");
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $col) {
        echo "Field: {$col['Field']} | Type: {$col['Type']}" . PHP_EOL;
    }
} catch (Exception $e) { echo $e->getMessage(); }
?>
