<?php
// Load Symfony Mailer only when composer dependencies are installed.
// Without vendor/ the script gracefully falls back to PHP mail().
if (file_exists(__DIR__ . '/vendor/autoload.php')) {
    require_once __DIR__ . '/vendor/autoload.php';
}

use Symfony\Component\Mailer\Transport;
use Symfony\Component\Mailer\Mailer;
use Symfony\Component\Mime\Email;

if (!function_exists('loadEmailConfig')) {
    function loadEmailConfig() {
        // No database connection — config is loaded exclusively from .env.php
        return null;
    }
}

function sendEmailFallback(string $to, string $subject, string $body, string $fromEmail, string $fromName, string $replyTo = '') {
    $headers = [
        "MIME-Version: 1.0",
        "Content-Type: text/html; charset=UTF-8",
        "From: $fromName <$fromEmail>",
        "Reply-To: " . ($replyTo ?: $fromEmail),
        "X-Mailer: PHP/" . phpversion()
    ];
    
    $result = mail($to, $subject, $body, implode("\r\n", $headers));
    
    $logMessage = date('Y-m-d H:i:s') . " - Fallback mail() attempt\n";
    $logMessage .= "  To: $to\n";
    $logMessage .= "  Subject: $subject\n";
    $logMessage .= "  Result: " . ($result ? 'success' : 'failed') . "\n\n";
    file_put_contents(__DIR__ . '/email_log.txt', $logMessage, FILE_APPEND);
    
    return $result;
}

if (!function_exists('send_mail_function')) {
    /**
     * Send an email with optional attachments
     * 
     * @param string $email_address Recipient email address
     * @param string $body Email body (HTML) - already formatted
     * @param string $subject Email subject
     * @param string $fromName Sender name
     * @param string $fromEmail Sender email (SMTP from)
     * @param string $replyTo Reply-to email address
     * @param array $attachments Optional array of file paths to attach
     * @return bool True if sent successfully, false otherwise
     */
    function send_mail_function($email_address, $body, $subject, $fromName, $fromEmail, $replyTo = '', $attachments = [])
    {
        // Try to load config from database first
        $dbConfig = loadEmailConfig();
        
        // Also check .env.php file as fallback
        $configFile = __DIR__ . '/.env.php';
        $fileConfig = file_exists($configFile) ? require $configFile : null;
        
        // Log that function was called
        $callerLog = date('Y-m-d H:i:s') . " - send_mail_function CALLED\n";
        $callerLog .= "  To: $email_address\n";
        $callerLog .= "  Subject: $subject\n";
        $callerLog .= "  From: $fromName <$fromEmail>\n";
        $callerLog .= "  Reply-To: $replyTo\n";
        $callerLog .= "  DB Config: " . ($dbConfig ? 'exists' : 'null') . "\n";
        $callerLog .= "  File Config: " . ($fileConfig ? 'exists' : 'null') . "\n";
        file_put_contents(__DIR__ . '/email_log.txt', $callerLog, FILE_APPEND);
        
        // Use database config if available and active, otherwise check .env.php
        $configSource = '';
        if ($dbConfig && !empty($dbConfig['is_active'])) {
            $smtpHost = $dbConfig['smtp_host'];
            $smtpPort = $dbConfig['smtp_port'];
            $smtpUsername = $dbConfig['smtp_username'];
            $smtpPassword = $dbConfig['smtp_password'];
            $encryption = $dbConfig['smtp_encryption'];
            // Use provided fromEmail/fromName/replyTo, fallback to config
            $smtpFromEmail = $fromEmail ?: $dbConfig['from_email'];
            $smtpFromName = $fromName ?: $dbConfig['from_name'];
            $smtpReplyTo = $replyTo ?: $dbConfig['from_email'];
            $configSource = 'database';
        } elseif ($fileConfig && isset($fileConfig['email'])) {
            $smtpHost = $fileConfig['email']['smtp_host'] ?? null;
            $smtpPort = $fileConfig['email']['smtp_port'] ?? 465;
            $smtpUsername = $fileConfig['email']['smtp_username'] ?? '';
            $smtpPassword = $fileConfig['email']['smtp_password'] ?? '';
            $encryption = $fileConfig['email']['smtp_encryption'] ?? 'ssl';
            $smtpFromEmail = $fromEmail ?: $fileConfig['email']['from_email'] ?? 'info@' . $smtpHost;
            $smtpFromName = $fromName ?: $fileConfig['email']['from_name'] ?? 'Siasa Insight';
            $smtpReplyTo = $replyTo ?: $fileConfig['email']['reply_to'] ?? $smtpFromEmail;
            $configSource = 'file';
        } else {
            $smtpHost = null;
            $configSource = 'none';
        }
        
        // Log config source
        $logMessage = date('Y-m-d H:i:s') . " - Email config source: $configSource\n";
        $logMessage .= "  To: $email_address\n";
        $logMessage .= "  Subject: $subject\n";
        if ($configSource !== 'none') {
            $logMessage .= "  SMTP: $smtpHost:$smtpPort\n";
            $logMessage .= "  From: $smtpFromName <$smtpFromEmail>\n";
            $logMessage .= "  Reply-To: $smtpReplyTo\n";
        }
        file_put_contents(__DIR__ . '/email_log.txt', $logMessage, FILE_APPEND);
        
        // If no SMTP config, try PHP mail() as fallback
        if (empty($smtpHost)) {
            $logMessage = date('Y-m-d H:i:s') . " - SMTP not configured, trying fallback mail()\n";
            $logMessage .= "  To: $email_address\n";
            $logMessage .= "  Subject: $subject\n";
            file_put_contents(__DIR__ . '/email_log.txt', $logMessage, FILE_APPEND);
            
            $defaultFromEmail = 'info@siasainsight.co.ke';
            $defaultFromName = 'Siasa Insight';
            return sendEmailFallback($email_address, $subject, $body, $defaultFromEmail, $defaultFromName, $replyTo);
        }

        try {
            // Build DSN from config
            $dsn = "smtp://" . urlencode($smtpUsername) . ":" . urlencode($smtpPassword) . "@$smtpHost:$smtpPort?encryption=$encryption&verify_peer=0";
            
            // Log the DSN (with masked password)
            $maskedDsn = "smtp://" . urlencode($smtpUsername) . ":****@$smtpHost:$smtpPort?encryption=$encryption&verify_peer=0";
            $logMessage = date('Y-m-d H:i:s') . " - Attempting SMTP connection\n";
            $logMessage .= "  DSN: $maskedDsn\n";
            file_put_contents(__DIR__ . '/email_log.txt', $logMessage, FILE_APPEND);
            
            $transport = Transport::fromDsn($dsn);
            $mailer = new Mailer($transport);

            // === Prepare Email ===
            $emailMessage = (new Email())
                ->from("\"$smtpFromName\" <$smtpFromEmail>")
                ->sender($smtpFromEmail)
                ->replyTo($smtpReplyTo)
                ->to($email_address)
                ->subject($subject)
                ->html($body);

            // === Handle Attachments (if any) ===
            if (!empty($attachments)) {
                foreach ($attachments as $filePath) {
                    if (file_exists($filePath)) {
                        $emailMessage->attachFromPath($filePath);
                    }
                }
            }

            // === Send Email ===
            $mailer->send($emailMessage);
            
            // Log successful send
            $bodyPreview = substr(strip_tags($body), 0, 100);
            $logMessage = date('Y-m-d H:i:s') . " - Email sent successfully\n";
            $logMessage .= "  To: $email_address\n";
            $logMessage .= "  Subject: $subject\n";
            $logMessage .= "  Config source: $configSource\n";
            $logMessage .= "  SMTP: $smtpHost:$smtpPort\n";
            $logMessage .= "  From: $smtpFromName <$smtpFromEmail>\n";
            $logMessage .= "  Reply-To: $smtpReplyTo\n";
            $logMessage .= "  Body preview: $bodyPreview\n\n";
            file_put_contents(__DIR__ . '/email_log.txt', $logMessage, FILE_APPEND);
            
            return true;

        } catch (\Exception $e) {
            // Log error with full details
            $logMessage = date('Y-m-d H:i:s') . " - Email ERROR\n";
            $logMessage .= "  To: $email_address\n";
            $logMessage .= "  Subject: $subject\n";
            $logMessage .= "  Config source: $configSource\n";
            $logMessage .= "  Error type: " . get_class($e) . "\n";
            $logMessage .= "  Error: " . $e->getMessage() . "\n";
            $logMessage .= "  Trace: " . substr($e->getTraceAsString(), 0, 500) . "\n\n";
            file_put_contents(__DIR__ . '/email_log.txt', $logMessage, FILE_APPEND);
            
            // Try PHP mail() as fallback
            $defaultFromEmail = 'info@siasainsight.co.ke';
            $defaultFromName = 'Siasa Insight';
            return sendEmailFallback($email_address, $subject, $body, $defaultFromEmail, $defaultFromName, $replyTo);
        }
    }
}

if (!function_exists('buildMsaniiEmailTemplate')) {
    /**
     * Build branded HTML email template with header, body, footer
     * Msanii brand colors: primary #ea0032, primary-dark #b70027, accent #f58220
     */
    function buildMsaniiEmailTemplate(string $content, string $subject, string $senderName = 'Prince Indah', string $senderEmail = 'info@siasainsight.co.ke', string $replyTo = 'bookings@prince-indah.live', ?int $year = null): string {
        if ($year === null) {
            $year = date("Y");
        }

        $html = '
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>' . htmlspecialchars($subject) . '</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"Helvetica Neue\", Arial, sans-serif; background-color: #f4f7fb; line-height: 1.6;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f7fb; padding: 20px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #ffffff; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
                    
                    <!-- Header -->
                    <tr>
                        <td style="background: linear-gradient(135deg, #ea0032 0%, #b70027 100%); padding: 20px;">
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="text-align: left; width: 80%;">
                                        <h1 style="margin: 0; color: #ffffff; font-size: 18px; font-weight: 700; letter-spacing: 0.5px;">Prince Indah</h1>
                                        <p style="margin: 4px 0 0; color: #fecaca; font-size: 12px;">Artist-Owned Ticketing</p>
                                    </td>
                                    <td style="text-align: right; width: 20%; vertical-align: middle;">
                                        <img src="https://prince-indah.live/images/32x32/29877241/RegalAfricanPortraitwithLion-Vrjiku2UqbafGr1Qeuhe2Q.png" alt="Prince Indah" class="brand-mark-img" style="height:36px;width:36px;object-fit:cover;display:inline-block;vertical-align:middle;border-radius:50%;background:#fff;border:1px solid #b91c1c;padding:2px;">
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    
                    <!-- Email Subject / Preheader -->
                    <tr>
                        <td style="padding: 0 40px 10px;">
                            <h2 style="margin: 0; color: #ea0032; font-size: 20px; font-weight: 700;">' . htmlspecialchars($subject) . '</h2>
                        </td>
                    </tr>
                    
                    <!-- Email Content -->
                    <tr>
                        <td style="padding: 0 40px 30px;">
                            <div style="color: #1f2937; font-size: 15px; line-height: 1.7;">
                                ' . $content . '
                            </div>
                        </td>
                    </tr>
                    
                    <!-- Divider -->
                    <tr>
                        <td style="padding: 0 40px 20px;">
                            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 0;">
                        </td>
                    </tr>
                    
                    <!-- Regards / Signature -->
                    <tr>
                        <td style="padding: 0 40px 30px;">
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="vertical-align: top; width: 56px; padding-right: 16px;">
                                        <img src="https://prince-indah.live/images/32x32/29877241/RegalAfricanPortraitwithLion-Vrjiku2UqbafGr1Qeuhe2Q.png" alt="Prince Indah" class="brand-mark-img" style="height:36px;width:36px;object-fit:cover;display:inline-block;vertical-align:middle;border-radius:50%;background:#fff;border:1px solid #b91c1c;padding:2px;">
                                    </td>
                                    <td style="vertical-align: top; padding-top: 8px;">
                                        <p style="margin: 0 0 4px 0; color: #ea0032; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Regards,</p>
                                        <p style="margin: 0 0 4px 0; color: #101018; font-size: 16px; font-weight: 700;">' . htmlspecialchars($senderName) . '</p>
                                        <p style="margin: 0; color: #64748b; font-size: 12px;"><a href="mailto:' . htmlspecialchars($senderEmail) . '" style="color: #ea0032; text-decoration: none;">' . htmlspecialchars($senderEmail) . '</a></p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="background-color: #ea0032; padding: 20px 40px; text-align: center;">
                            <p style="margin: 0 0 8px 0; color: #ffffff; font-size: 12px;">This email was sent by Prince Indah Ticketing.</p>
                            <p style="margin: 0; color: #fecaca; font-size: 11px;">&copy; ' . $year . ' Prince Indah. All rights reserved.</p>
                        </td>
                    </tr>
                    
                </table>
            </td>
        </tr>
    </table>
</body>
</html>';

        return $html;
    }
}