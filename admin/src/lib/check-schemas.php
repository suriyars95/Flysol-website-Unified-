<?php
try {
    $pdo = new PDO('mysql:host=localhost;dbname=flysol_cms', 'root', '');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    foreach (['services', 'products'] as $table) {
        echo "--- $table ---" . PHP_EOL;
        $stmt = $pdo->query("DESCRIBE $table");
        $cols = $stmt->fetchAll(PDO::FETCH_ASSOC);
        foreach ($cols as $col) {
            echo "Field: {$col['Field']} | Type: {$col['Type']} | Null: {$col['Null']}" . PHP_EOL;
        }
    }
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . PHP_EOL;
}
?>
