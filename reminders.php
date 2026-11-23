<?php
header('Content-Type: application/json; charset=utf-8');
$file = dirname(__DIR__) . '/secret/reminders.json';
function rem_load($f){ $d = is_file($f) ? json_decode(@file_get_contents($f), true) : []; return is_array($d) ? $d : []; }
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
  $ep = isset($_GET['endpoint']) ? $_GET['endpoint'] : '';
  $out = ['times' => []];
  foreach (rem_load($file) as $r) { if (($r['endpoint'] ?? '') === $ep) { $out['times'] = $r['times'] ?? []; break; } }
  echo json_encode($out); exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo '{"ok":false}'; exit; }
$in = json_decode(file_get_contents('php://input'), true);
if (!is_array($in) || empty($in['endpoint'])) { http_response_code(400); echo '{"ok":false}'; exit; }
$times = [];
if (isset($in['times']) && is_array($in['times'])) {
  foreach ($in['times'] as $t) { if (is_string($t) && preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $t)) $times[] = $t; }
}
$times = array_values(array_unique($times)); sort($times); $times = array_slice($times, 0, 12);
$tz = (isset($in['tz']) && is_string($in['tz'])) ? substr(preg_replace('#[^A-Za-z0-9_/+\-]#', '', $in['tz']), 0, 40) : 'America/Sao_Paulo';
$fp = fopen($file, 'c+'); if (!$fp) { http_response_code(500); echo '{"ok":false}'; exit; }
flock($fp, LOCK_EX); $cur = stream_get_contents($fp); $list = json_decode($cur, true); if (!is_array($list)) $list = [];
$found = false;
foreach ($list as &$r) { if (($r['endpoint'] ?? '') === $in['endpoint']) { $r['times'] = $times; $r['tz'] = $tz; $r['ts'] = date('c'); $found = true; break; } }
unset($r);
if (!$found) { $list[] = ['endpoint' => $in['endpoint'], 'times' => $times, 'tz' => $tz, 'ts' => date('c')]; }
ftruncate($fp, 0); rewind($fp); fwrite($fp, json_encode($list, JSON_UNESCAPED_SLASHES)); fflush($fp); flock($fp, LOCK_UN); fclose($fp);
echo json_encode(['ok' => true, 'times' => $times]);
