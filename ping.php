<?php
header('Content-Type: text/plain; charset=utf-8');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
$ua = isset($_SERVER['HTTP_USER_AGENT']) ? $_SERVER['HTTP_USER_AGENT'] : '';
if ($ua === '' || preg_match('/bot|crawl|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegram|discord|preview|monitor|headless|python-requests|curl|wget|lighthouse|pingdom|uptime/i', $ua)) { http_response_code(204); exit; }
$cfgFile = dirname(__DIR__) . '/secret/discord.json';
if (!is_file($cfgFile)) { http_response_code(204); exit; }
$cfg = json_decode(@file_get_contents($cfgFile), true);
$url = is_array($cfg) && !empty($cfg['webhook']) ? $cfg['webhook'] : '';
if (!$url || strpos($url, 'https://discord.com/api/webhooks/') !== 0) { http_response_code(204); exit; }
if (preg_match('/iphone/i',$ua)) $dev='iPhone';
elseif (preg_match('/ipad/i',$ua)) $dev='iPad';
elseif (preg_match('/android/i',$ua)) $dev='Android';
elseif (preg_match('/windows/i',$ua)) $dev='PC (Windows)';
elseif (preg_match('/macintosh|mac os x/i',$ua)) $dev='Mac';
elseif (preg_match('/linux/i',$ua)) $dev='PC (Linux)';
else $dev='Dispositivo';
$ip = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '';
if (($ip === '' || preg_match('/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1)/', $ip)) && !empty($_SERVER['HTTP_X_FORWARDED_FOR'])) { $parts = explode(',', $_SERVER['HTTP_X_FORWARDED_FOR']); $ip = trim($parts[0]); }
if (!filter_var($ip, FILTER_VALIDATE_IP)) { $ip = ''; }
$now = new DateTime('now', new DateTimeZone('America/Sao_Paulo'));
$msg = "🌿 Fôlego • novo acesso • " . $dev . ($ip !== '' ? " • IP " . $ip : '') . " • " . $now->format('d/m \à\s H:i');
$payload = json_encode(['username'=>'Fôlego','content'=>$msg], JSON_UNESCAPED_UNICODE);
$ch=curl_init($url); curl_setopt_array($ch,[CURLOPT_POST=>true,CURLOPT_HTTPHEADER=>['Content-Type: application/json'],CURLOPT_POSTFIELDS=>$payload,CURLOPT_RETURNTRANSFER=>true,CURLOPT_TIMEOUT=>6]); @curl_exec($ch); curl_close($ch);
http_response_code(204);
