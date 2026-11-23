<?php
header('Content-Type: application/json; charset=utf-8');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo '{"ok":false}'; exit; }
$raw = file_get_contents('php://input');
$sub = json_decode($raw, true);
if (!is_array($sub) || empty($sub['endpoint'])) { http_response_code(400); echo '{"ok":false}'; exit; }
$file = dirname(__DIR__) . '/secret/push_subs.json';
$fp = fopen($file, 'c+');
if (!$fp) { http_response_code(500); echo '{"ok":false}'; exit; }
flock($fp, LOCK_EX);
$cur = stream_get_contents($fp);
$list = json_decode($cur, true); if (!is_array($list)) $list = [];
$found = false;
foreach ($list as &$it) { if (isset($it['endpoint']) && $it['endpoint'] === $sub['endpoint']) { $it = $sub; $found = true; break; } }
unset($it);
if (!$found) { $sub['ts'] = date('c'); $list[] = $sub; }
ftruncate($fp, 0); rewind($fp); fwrite($fp, json_encode($list, JSON_UNESCAPED_SLASHES)); fflush($fp);
flock($fp, LOCK_UN); fclose($fp);
echo '{"ok":true}';
