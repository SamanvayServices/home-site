<?php
// Lists every page for search engines, using whatever address the site is hosted at.
header('Content-Type: application/xml; charset=utf-8');
$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
$base = ($https ? 'https://' : 'http://') . $_SERVER['HTTP_HOST'] . rtrim(dirname($_SERVER['SCRIPT_NAME']), '/\\') . '/';
echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n" . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
foreach (glob(__DIR__ . '/*.html') as $f) {
    $n = basename($f);
    echo '<url><loc>' . htmlspecialchars($base . ($n === 'index.html' ? '' : $n)) . '</loc><lastmod>' . date('Y-m-d', filemtime($f)) . "</lastmod></url>\n";
}
echo '</urlset>';
