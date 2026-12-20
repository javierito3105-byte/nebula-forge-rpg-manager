<?php
// Utilidades comunes: sesión, respuestas JSON y lectura del cuerpo JSON.
session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
session_start();
header('Content-Type: application/json; charset=utf-8');

function jsonResponse(array $data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function requireMethod(string $method): void
{
    if ($_SERVER['REQUEST_METHOD'] !== $method) {
        header('Allow: ' . $method);
        jsonResponse(['ok' => false, 'mensaje' => 'Método no permitido'], 405);
    }
}

function readJsonBody(): array
{
    $data = json_decode(file_get_contents('php://input'), true);
    if (!is_array($data)) {
        jsonResponse(['ok' => false, 'mensaje' => 'El cuerpo debe ser un JSON válido'], 400);
    }
    return $data;
}

// Para proteger futuros endpoints: devuelve el usuario en sesión o corta con 401.
function requireAuth(): array
{
    if (empty($_SESSION['usuario'])) {
        jsonResponse(['ok' => false, 'mensaje' => 'No hay sesión activa'], 401);
    }
    return $_SESSION['usuario'];
}
