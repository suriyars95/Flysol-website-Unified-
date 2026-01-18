<?php
try {
    $pdo = new PDO('mysql:host=localhost;dbname=flysol_cms', 'root', '');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    echo "--- Schema: cards ---" . PHP_EOL;
    $stmt = $pdo->query("DESCRIBE cards");
    $cols = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($cols as $col) {
        echo "Field: {$col['Field']} | Type: {$col['Type']} | Null: {$col['Null']}" . PHP_EOL;
    }
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . PHP_EOL;
}
?>
