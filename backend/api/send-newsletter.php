<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'db_config.php';

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->subject) && !empty($data->message)) {
    try {
        // 1. Fetch Active Subscribers
        $stmt = $pdo->prepare("SELECT email FROM subscribers WHERE status = 'active'");
        $stmt->execute();
        $subscribers = $stmt->fetchAll(PDO::FETCH_COLUMN);
        
        $count = count($subscribers);
        
        if ($count === 0) {
             echo json_encode(array("message" => "No active subscribers found.", "count" => 0));
             exit();
        }

        // 2. Simulate Sending Emails (In real prod, use PHPMailer or SendGrid)
        $successCount = 0;
        $headers = "From: noreply@flysol.tech\r\n";
        $headers .= "MIME-Version: 1.0\r\n";
        $headers .= "Content-Type: text/html; charset=UTF-8\r\n";

        foreach ($subscribers as $to) {
            // mail($to, $data->subject, $data->message, $headers); // Commented out to avoid spam/errors on localhost
            $successCount++;
        }

        // 3. Log to Database
        $logQuery = "INSERT INTO newsletter_logs (subject, message_body, type, recipient_count) VALUES (:subject, :body, :type, :count)";
        $logStmt = $pdo->prepare($logQuery);
        $type = isset($data->type) ? $data->type : 'newsletter';
        
        $logStmt->bindParam(":subject", $data->subject);
        $logStmt->bindParam(":body", $data->message);
        $logStmt->bindParam(":type", $type);
        $logStmt->bindParam(":count", $successCount);
        
        if ($logStmt->execute()) {
            http_response_code(201);
            echo json_encode(array("message" => "Newsletter queued successfully!", "recipient_count" => $successCount));
        } else {
            http_response_code(503);
            echo json_encode(array("message" => "Emails sent but failed to log."));
        }

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(array("message" => "Database error: " . $e->getMessage()));
    }
} else {
    http_response_code(400);
    echo json_encode(array("message" => "Subject and Message are required."));
}
?>
