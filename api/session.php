<?php
require_once __DIR__ . '/helpers.php';

requireMethod('GET');
$usuario = requireAuth(); // 401 si no hay sesión activa
jsonResponse(['ok' => true, 'usuario' => $usuario]);
