<?php
// Emails website form submissions to the office. Nothing is stored on the server.
$to = 'customer.samanvay@gmail.com';

header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');
function reply($code, $ok) { http_response_code($code); echo json_encode(['ok' => $ok]); exit; }

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') reply(405, false);
if (!empty($_POST['website'])) reply(400, false); // hidden field that only bots fill in

function field($k, $max) {
    $v = $_POST[$k] ?? '';
    return is_string($v) ? substr(trim($v), 0, $max) : '';
}
function line($k, $max) { return preg_replace('/[\r\n\t\0]+/', ' ', field($k, $max)); }

$name = line('name', 100); $phone = line('phone', 20); $email = line('email', 150);
$topic = line('topic', 80); $time = line('time', 60); $message = field('message', 3000);
$kind = line('kind', 40) === 'Call back request' ? 'Call back request' : 'Website enquiry';

if ($name === '' || strlen(preg_replace('/\D/', '', $phone)) < 10 || ($_POST['consent'] ?? '') !== 'yes') reply(422, false);
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) reply(422, false);

$body = "$kind\n\nName: $name\nPhone: $phone\n"
      . ($email !== '' ? "Email: $email\n" : '')
      . "Regarding: $topic\n"
      . ($time !== '' ? "Best time: $time\n" : '')
      . "Agreed to be contacted: Yes\n"
      . ($message !== '' ? "\n$message\n" : '');

$host = preg_replace('/[^a-z0-9.-]/i', '', preg_replace('/^www\.|:\d+$/i', '', $_SERVER['HTTP_HOST'] ?? 'localhost'));
$headers = ["From: Samanvay website <website@$host>", 'Content-Type: text/plain; charset=UTF-8', 'MIME-Version: 1.0'];
if ($email !== '') $headers[] = "Reply-To: $email";
$subject = '=?UTF-8?B?' . base64_encode("$kind: $topic") . '?=';

$sent = @mail($to, $subject, $body, implode("\r\n", $headers));
reply($sent ? 200 : 500, $sent);
