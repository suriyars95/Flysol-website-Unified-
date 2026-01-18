<?php
try {
    $pdo = new PDO('mysql:host=localhost;dbname=flysol_cms', 'root', '');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $tables = ['services', 'products', 'cards'];
    foreach ($tables as $table) {
        echo "--- Table: $table ---" . PHP_EOL;
        $stmt = $pdo->query("SELECT id, status FROM $table");
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        if (empty($rows)) {
            echo "No records found." . PHP_EOL;
        } else {
            foreach ($rows as $row) {
                echo "ID: {$row['id']} | Status: [" . ($row['status'] ?? 'NULL') . "]" . PHP_EOL;
            }
        }
        echo PHP_EOL;
    }
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . PHP_EOL;
}
?>
