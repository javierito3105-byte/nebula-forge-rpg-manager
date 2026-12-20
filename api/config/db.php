<?php
// Conexión centralizada a MySQL mediante PDO. Se incluye con require_once desde cada endpoint.
const DB_HOST = 'localhost';
const DB_NAME = 'rpg_manager';
const DB_USER = 'root';   // XAMPP por defecto
const DB_PASS = '';       // XAMPP por defecto

function getConnection(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4';
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
    }
    return $pdo;
}
