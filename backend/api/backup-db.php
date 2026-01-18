<?php
require_once 'db_config.php';

// Increase time limit for large databases
set_time_limit(300);

// CLI check to avoid header errors
$isCli = (php_sapi_name() === 'cli');

if (!$isCli) {
    header('Content-Type: text/plain');
}

try {
    $tables = array();
    $sql = "SHOW TABLES";
    $result = $pdo->query($sql);
    while ($row = $result->fetch(PDO::FETCH_NUM)) {
        $tables[] = $row[0];
    }

    $sqlScript = "";
    $sqlScript .= "-- Flysol CMS Backup\n";
    $sqlScript .= "-- Generated: " . date('Y-m-d H:i:s') . "\n\n";
    $sqlScript .= "SET FOREIGN_KEY_CHECKS=0;\n\n";

    foreach ($tables as $table) {
        // Structure
        $row = $pdo->query("SHOW CREATE TABLE $table")->fetch(PDO::FETCH_NUM);
        $sqlScript .= "\n\n" . $row[1] . ";\n\n";

        // Data
        $result = $pdo->query("SELECT * FROM $table");
        $rows = $result->fetchAll(PDO::FETCH_NUM);
        $columnCount = $result->columnCount();

        foreach ($rows as $row) {
            $sqlScript .= "INSERT INTO $table VALUES(";
            for ($j = 0; $j < $columnCount; $j++) {
                $row[$j] = isset($row[$j]) ? addslashes($row[$j]) : null;
                
                if (isset($row[$j])) {
                    $sqlScript .= '"' . $row[$j] . '"';
                } else {
                    $sqlScript .= 'NULL';
                }
                if ($j < ($columnCount - 1)) {
                    $sqlScript .= ',';
                }
            }
            $sqlScript .= ");\n";
        }
        $sqlScript .= "\n";
    }

    $sqlScript .= "SET FOREIGN_KEY_CHECKS=1;\n";

    // Save to file
    $backupFile = 'flysol_cms_backup.sql';
    file_put_contents($backupFile, $sqlScript);

    if ($isCli) {
        echo "Backup successfully created at: " . __DIR__ . "\\" . $backupFile . "\n";
    } else {
        // Force download if web
        header('Content-Description: File Transfer');
        header('Content-Type: application/octet-stream');
        header('Content-Disposition: attachment; filename=' . basename($backupFile));
        header('Expires: 0');
        header('Cache-Control: must-revalidate');
        header('Pragma: public');
        header('Content-Length: ' . filesize($backupFile));
        readfile($backupFile);
        exit;
    }

} catch (PDOException $e) {
    echo "Error: " . $e->getMessage();
}
?>
