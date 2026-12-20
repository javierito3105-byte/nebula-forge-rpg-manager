<?php
require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/config/db.php';

requireMethod('POST');
$body = readJsonBody();

$email = trim($body['email'] ?? '');
$password = $body['password'] ?? '';

// Validación de los datos recibidos
if ($email === '' || $password === '') {
    jsonResponse(['ok' => false, 'mensaje' => 'Email y contraseña son obligatorios'], 400);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    jsonResponse(['ok' => false, 'mensaje' => 'El email no tiene un formato válido'], 400);
}

try {
    // Sentencia preparada: evita inyección SQL
    $stmt = getConnection()->prepare(
        'SELECT u.id, u.nombre, u.email, u.password_hash, r.nombre AS rol
         FROM usuarios u JOIN roles r ON r.id = u.rol_id
         WHERE u.email = :email AND u.activo = 1'
    );
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch();
} catch (PDOException $e) {
    jsonResponse(['ok' => false, 'mensaje' => 'Error interno del servidor'], 500);
}

// Mismo mensaje si no existe el usuario o la contraseña falla (no revela cuál)
if (!$user || !password_verify($password, $user['password_hash'])) {
    jsonResponse(['ok' => false, 'mensaje' => 'Email o contraseña incorrectos'], 401);
}

session_regenerate_id(true); // evita fijación de sesión
$_SESSION['usuario'] = [
    'id' => (int)$user['id'],
    'nombre' => $user['nombre'],
    'email' => $user['email'],
    'rol' => $user['rol'],
];

// La respuesta nunca incluye la contraseña ni su hash
jsonResponse(['ok' => true, 'mensaje' => 'Sesión iniciada', 'usuario' => $_SESSION['usuario']]);
