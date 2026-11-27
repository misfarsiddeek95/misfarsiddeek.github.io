<?php
/**
 * Contact form endpoint. Accepts a POST, validates it, emails it, returns JSON:
 * { "success": bool, "message": string, "errors"?: { field: message } }
 */

declare(strict_types=1);

const MAIL_TO = 'asmmisfar@gmail.com';

// Sender address. On a live host set this to a mailbox on your own domain
// (for example 'no-reply@yourdomain.com') or mail is likely to be marked as spam.
// Left empty, it is derived from the server name.
const MAIL_FROM = '';

const MAX_BODY_BYTES = 32768;

ini_set('display_errors', '0'); // a PHP warning must never corrupt the JSON

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

/** @param array<string,string> $errors */
function respond(int $status, bool $success, string $message, array $errors = []): void
{
    http_response_code($status);
    $payload = ['success' => $success, 'message' => $message];
    if ($errors) {
        $payload['errors'] = $errors;
    }
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

/** Trimmed UTF-8 text without control characters; '' for anything else. */
function input(string $key, bool $multiline = false): string
{
    $value = $_POST[$key] ?? '';
    if (!is_string($value) || preg_match('//u', $value) !== 1) {
        return '';
    }
    $value = str_replace(["\r\n", "\r"], "\n", $value);
    // single-line fields lose newlines too, which blocks header injection
    $pattern = $multiline ? '/[^\P{Cc}\n\t]/u' : '/\p{Cc}+/u';

    return trim((string) preg_replace($pattern, $multiline ? '' : ' ', $value));
}

/** Character count without depending on the mbstring extension. */
function length(string $value): int
{
    return (int) preg_match_all('/./us', $value);
}

function encodeHeader(string $value): string
{
    if (preg_match('/^[\x20-\x7E]*$/', $value) === 1) {
        return $value;
    }
    // split on whole characters so each encoded word stays within RFC 2047 limits
    preg_match_all('/.{1,10}/us', $value, $chunks);

    return implode("\r\n ", array_map(
        static fn (string $chunk): string => '=?UTF-8?B?' . base64_encode($chunk) . '?=',
        $chunks[0]
    ));
}

function senderAddress(): string
{
    if (MAIL_FROM !== '') {
        return MAIL_FROM;
    }
    $host = preg_replace('/^www\./', '', strtolower((string) ($_SERVER['SERVER_NAME'] ?? '')));
    $address = 'no-reply@' . $host;

    return filter_var($address, FILTER_VALIDATE_EMAIL) ? $address : 'no-reply@localhost.localdomain';
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, false, 'This address only accepts form submissions.');
}

if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > MAX_BODY_BYTES) {
    respond(413, false, 'That message is too long. Please shorten it.');
}

// Honeypot: hidden from people, so any value means a bot.
if (($_POST['hp_check'] ?? '') !== '') {
    respond(400, false, 'Your message was not sent. Please email ' . MAIL_TO . ' instead.');
}

$name    = input('name');
$email   = input('email');
$subject = input('subject');
$message = input('message', true);

$errors = [];
if (length($name) < 2 || length($name) > 100) {
    $errors['name'] = 'Enter your name (2 to 100 characters).';
}
if (strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Enter an address like name@example.com.';
}
if (length($subject) < 3 || length($subject) > 150) {
    $errors['subject'] = 'Enter a subject (3 to 150 characters).';
}
if (length($message) < 10 || length($message) > 5000) {
    $errors['message'] = 'Enter a message (10 to 5000 characters).';
}
if ($errors) {
    respond(422, false, 'Check the highlighted fields.', $errors);
}

$headers = [
    'From'                      => 'Portfolio contact form <' . senderAddress() . '>',
    'Reply-To'                  => $email, // validated above, cannot contain CR or LF
    'MIME-Version'              => '1.0',
    'Content-Type'              => 'text/plain; charset=UTF-8',
    'Content-Transfer-Encoding' => 'base64',
];

// Plain text only, so nothing typed by a visitor is ever interpreted as HTML.
$body = "Name: {$name}\nEmail: {$email}\nSubject: {$subject}\n\n{$message}\n";

$sent = function_exists('mail') && mail(
    MAIL_TO,
    encodeHeader('[Portfolio] ' . $subject),
    chunk_split(base64_encode($body)),
    $headers
);

if (!$sent) {
    error_log('send-email.php: mail() failed');
    respond(500, false, 'Your message was not sent. Please email ' . MAIL_TO . ' instead.');
}

respond(200, true, 'Thanks, your message has been sent. I will reply by email.');
