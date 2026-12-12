<?php
/**
 * Contact form handler for Hostinger.
 * Receives the brief from /contact (and /ar/contact) and emails it to Ismail.
 * Replies JSON: {"ok":true} or {"ok":false,"errors":[{"field":"…","message":"…"}]}.
 *
 * The From address must be a real mailbox on the domain (created in hPanel → Emails),
 * otherwise Hostinger may refuse or Gmail may mark the message as spam.
 */

const SEND_TO     = 'contact@ismailkhentache.com';
const SEND_FROM   = 'contact@ismailkhentache.com';
const FROM_NAME   = 'ismailkhentache.com';
const SITE_HOSTS  = ['ismailkhentache.com', 'www.ismailkhentache.com'];
const RATE_MAX    = 5;    // briefs per visitor…
const RATE_WINDOW = 600;  // …per 10 minutes

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function reply(int $status, array $body): void {
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    reply(405, ['ok' => false, 'errors' => [['message' => 'Use POST.']]]);
}

// Only accept posts from the site itself.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '') {
    $host = strtolower((string) parse_url($origin, PHP_URL_HOST));
    if (!in_array($host, SITE_HOSTS, true)) {
        reply(403, ['ok' => false, 'errors' => [['message' => 'Not allowed.']]]);
    }
}

// Spam trap: real people never fill the hidden field. Pretend success, send nothing.
if (trim((string) ($_POST['_gotcha'] ?? '')) !== '') {
    reply(200, ['ok' => true]);
}

// Simple per-visitor rate limit.
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rateFile = sys_get_temp_dir() . '/ik-contact-' . hash('sha256', $ip);
$now = time();
$hits = [];
if (is_readable($rateFile)) {
    $hits = array_filter(
        array_map('intval', explode(',', (string) file_get_contents($rateFile))),
        fn ($t) => $t > $now - RATE_WINDOW
    );
}
if (count($hits) >= RATE_MAX) {
    reply(429, ['ok' => false, 'errors' => [['message' => 'Too many briefs in a short time. Please try again in a few minutes.']]]);
}

/** Read a field as one clean line or block of text, with a length limit. */
function field(string $key, int $max, bool $multiline = false): string {
    $v = (string) ($_POST[$key] ?? '');
    $v = str_replace("\0", '', $v);
    $v = $multiline ? str_replace("\r\n", "\n", $v) : preg_replace('/[\r\n\t]+/', ' ', $v);
    $v = trim($v);
    return mb_substr($v, 0, $max);
}

$name    = field('name', 100);
$email   = field('email', 200);
$company = field('company', 150);
$country = field('country', 20);
$type    = field('type', 20);
$typeOther = field('type_other', 150);
$budget  = field('budget', 150);
$message = field('message', 5000, true);
$lang    = field('_language', 5) === 'ar' ? 'ar' : 'en';

$errors = [];
if ($name === '') $errors[] = ['field' => 'name', 'message' => 'Name is missing.'];
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = ['field' => 'email', 'message' => 'Email is not valid.'];
if ($country === '') $errors[] = ['field' => 'country', 'message' => 'Country is missing.'];
$types = [
    'identity' => 'Brand identity', 'rebrand' => 'Rebrand',
    'packaging' => 'Packaging', 'editorial' => 'Editorial', 'advertising' => 'Advertising',
    'presentations' => 'Presentations', 'other' => 'Other',
];
if (!isset($types[$type]) || ($type === 'other' && $typeOther === '')) $errors[] = ['field' => 'type', 'message' => 'Project type is missing.'];
if (mb_strlen($message) < 20) $errors[] = ['field' => 'message', 'message' => 'Message is too short.'];
if ($errors) {
    reply(422, ['ok' => false, 'errors' => $errors]);
}

$countries = [
    'AE' => 'United Arab Emirates', 'SA' => 'Saudi Arabia', 'QA' => 'Qatar', 'KW' => 'Kuwait',
    'BH' => 'Bahrain', 'OM' => 'Oman', 'DZ' => 'Algeria', 'OTHER' => 'Other',
];

$lines = [
    'New project brief from ismailkhentache.com',
    '',
    'Name:     ' . $name,
    'Email:    ' . $email,
    'Company:  ' . ($company !== '' ? $company : '—'),
    'Country:  ' . ($countries[$country] ?? $country),
    'Project:  ' . ($type === 'other' ? 'Other: ' . $typeOther : $types[$type]),
    'Budget:   ' . ($budget !== '' ? $budget : '—'),
    'Language: ' . ($lang === 'ar' ? 'Arabic site' : 'English site'),
    '',
    'Message:',
    $message,
    '',
    '—',
    'Reply to this email to answer ' . $name . ' directly.',
];
$body = implode("\n", $lines);

$encode = fn (string $s) => '=?UTF-8?B?' . base64_encode($s) . '?=';
$subject = $encode('New brief: ' . $name . ($company !== '' ? ' (' . $company . ')' : ''));
$headers = implode("\r\n", [
    'From: ' . $encode(FROM_NAME) . ' <' . SEND_FROM . '>',
    'Reply-To: ' . $encode($name) . ' <' . $email . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'X-Mailer: ismailkhentache.com contact form',
]);

$sent = mail(SEND_TO, $subject, $body, $headers, '-f' . SEND_FROM);
if (!$sent) {
    reply(502, ['ok' => false, 'errors' => [['message' => 'The message could not be sent. Please email or WhatsApp instead.']]]);
}

$hits[] = $now;
@file_put_contents($rateFile, implode(',', $hits), LOCK_EX);

reply(200, ['ok' => true]);
