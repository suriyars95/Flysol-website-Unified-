<?php
// Debug wrapper to capture errors
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

$logFile = __DIR__ . '/debug_update_log.txt';
file_put_contents($logFile, "--- Request at " . date('Y-m-d H:i:s') . " ---\n", FILE_APPEND);

require_once 'db_config.php';

// Capture Raw Input
$rawInput = file_get_contents("php://input");
file_put_contents($logFile, "Raw Input: " . $rawInput . "\n", FILE_APPEND);

$data = json_decode($rawInput);

if (!$data) {
    file_put_contents($logFile, "JSON Decode Failed: " . json_last_error_msg() . "\n", FILE_APPEND);
    die("JSON Decode Failed");
}

if (empty($data->id)) {
    file_put_contents($logFile, "Missing ID\n", FILE_APPEND);
}

try {
    // Try a dry run update or just verify connection
    file_put_contents($logFile, "PDO Connected. Updating ID: " . ($data->id ?? 'NULL') . "\n", FILE_APPEND);
    
    // Check if ID exists
    if (!empty($data->id)) {
        $stmt = $pdo->prepare("SELECT id FROM home_hero WHERE id = ?");
        $stmt->execute([$data->id]);
        $exists = $stmt->fetch();
        file_put_contents($logFile, "ID Exists: " . ($exists ? 'Yes' : 'No') . "\n", FILE_APPEND);
    }

} catch (PDOException $e) {
    file_put_contents($logFile, "PDO Error: " . $e->getMessage() . "\n", FILE_APPEND);
}
?>
