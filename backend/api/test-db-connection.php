<?php
// Test Database Connection and Schema
header("Content-Type: application/json; charset=UTF-8");

require_once 'db_config.php';

$results = array(
    "connection" => false,
    "database" => "",
    "tables" => array(),
    "counts" => array(),
    "errors" => array()
);

try {
    // Test connection
    $results["connection"] = true;
    $results["database"] = "flysol_cms";
    
    // Check if tables exist
    $tables = array('services', 'products', 'case_studies');
    
    foreach ($tables as $table) {
        try {
            $query = "SELECT COUNT(*) as count FROM $table";
            $stmt = $pdo->prepare($query);
            $stmt->execute();
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            
            $results["tables"][] = $table;
            $results["counts"][$table] = $row['count'];
        } catch (PDOException $e) {
            $results["errors"][$table] = "Table does not exist or error: " . $e->getMessage();
        }
    }
    
    // Check table structures
    foreach ($tables as $table) {
        try {
            $query = "DESCRIBE $table";
            $stmt = $pdo->prepare($query);
            $stmt->execute();
            $columns = $stmt->fetchAll(PDO::FETCH_COLUMN);
            $results["structure"][$table] = $columns;
        } catch (PDOException $e) {
            // Table doesn't exist
        }
    }
    
    http_response_code(200);
    echo json_encode($results, JSON_PRETTY_PRINT);
    
} catch (PDOException $e) {
    $results["errors"]["connection"] = $e->getMessage();
    http_response_code(500);
    echo json_encode($results, JSON_PRETTY_PRINT);
}
?>
