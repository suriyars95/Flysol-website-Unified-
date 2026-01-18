<?php
require_once 'db_config.php';
try {
    $result = $pdo->query("DESCRIBE home_hero")->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($result, JSON_PRETTY_PRINT);
} catch (PDOException $e) {
    echo json_encode(["error" => $e->getMessage()]);
}
?>
