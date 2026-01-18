<?php
try {
    $pdo = new PDO('mysql:host=localhost;dbname=flysol_cms', 'root', '');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $tables = ['services', 'products', 'cards'];
    foreach ($tables as $table) {
        $stmt = $pdo->prepare("UPDATE $table SET status = 'active'");
        $stmt->execute();
        echo "Updated table $table: " . $stmt->rowCount() . " rows" . PHP_EOL;
    }
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . PHP_EOL;
}
?>
