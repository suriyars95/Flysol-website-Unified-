<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once 'db_config.php';

try {
    echo "Connected to database: " . $db_name . "\n";
    
    $stmt = $pdo->query("SELECT @@hostname as h, @@port as p, CURRENT_USER() as u");
    $info = $stmt->fetch(PDO::FETCH_ASSOC);
    echo "Server Info: " . json_encode($info) . "\n";
    
    // List tables
    $stmt = $pdo->query("SHOW TABLES");
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    echo "Tables: " . implode(", ", $tables) . "\n";
    
    // Describe services table
    if (in_array('services', $tables)) {
        $stmt = $pdo->query("DESCRIBE services");
        echo "Columns in services:\n";
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            echo $row['Field'] . " (" . $row['Type'] . ")\n";
        }
    } else {
        echo "Table 'services' not found!\n";
    }

} catch(PDOException $e) {
    echo "Error: " . $e->getMessage();
}
?>
