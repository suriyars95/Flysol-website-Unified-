<?php
try {
    $pdo = new PDO('mysql:host=localhost;dbname=flysol_cms', 'root', '');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $tables = ['services', 'products', 'cards', 'leads'];
    foreach ($tables as $table) {
        $stmt = $pdo->query("SELECT count(*) as count FROM $table");
        $res = $stmt->fetch();
        echo "Table $table count: " . $res['count'] . PHP_EOL;
    }
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . PHP_EOL;
}
?>
