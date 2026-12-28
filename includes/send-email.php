<?php
// Msanii — Email send endpoint
// Uses the local Siasa email plugin (Symfony Mailer + PHP mail() fallback)
// Wraps all bodies in the Msanii branded template; supports attachments

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit;
}

require_once __DIR__ . '/email/email_function.php';
require_once __DIR__ . '/ticket_pdf.php';

$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    $input = $_POST;
}

$to        = $input['to'] ?? '';
$subject   = $input['subject'] ?? '';
$body      = $input['body'] ?? '';          // inner HTML content (will be wrapped in branded template)
$fromName  = $input['fromName'] ?? 'Prince Indah';
$fromEmail = $input['fromEmail'] ?? 'info@siasainsight.co.ke';
$replyTo   = $input['replyTo'] ?? 'bookings@prince-indah.live';
$attachments = $input['attachments'] ?? []; // array of file paths
$ticket = $input['ticket'] ?? null;         // ticket data for PDF attachment

if (empty($to) || empty($subject)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Missing required fields: to, subject']);
    exit;
}

// Generate ticket PDF attachment if ticket data provided
if ($ticket) {
    $pdfPath = sys_get_temp_dir() . '/msanii_ticket_' . $ticket['id'] . '.pdf';
    $pdfBytes = generateTicketPdf(
        $ticket['id'],
        $ticket['eventTitle'],
        $ticket['tierName'],
        $ticket['eventDate'],
        $ticket['eventTime'],
        $ticket['venue'],
        $ticket['attendeeName'],
        (int)($ticket['quantity'] ?? 1),
        (float)($ticket['amount'] ?? 0),
        $to,                      // email
        $ticket['phone'] ?? '',   // phone
        $ticket['created'] ?? ''  // purchased date
    );
    file_put_contents($pdfPath, $pdfBytes);
    $attachments[] = $pdfPath;
}

// Wrap body in branded Msanii template
$htmlBody = buildMsaniiEmailTemplate($body, $subject, $fromName, $fromEmail, $replyTo);

$success = send_mail_function($to, $htmlBody, $subject, $fromName, $fromEmail, $replyTo, $attachments);

// Clean up temp PDF files
if ($ticket && isset($pdfPath) && file_exists($pdfPath)) {
    @unlink($pdfPath);
}

if ($success) {
    echo json_encode(['success' => true, 'message' => 'Email sent successfully']);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Failed to send email']);
}
