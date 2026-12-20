# RPG Manager · Nebula Forge

## Puesta en marcha (XAMPP)
1. Copiar esta carpeta a `C:\xampp\htdocs\rpg-manager`.
2. Arrancar **Apache** y **MySQL** en XAMPP.
3. Importar `database/rpg_manager.sql` (phpMyAdmin → Importar, o `mysql -u root < database/rpg_manager.sql`).
4. Abrir http://localhost/rpg-manager/

Usuarios de prueba (contraseña `Nebula123`): `gm@nebula.com` (GM), `jugador@nebula.com` y `dax@nebula.com` (Jugador).

## API (Sprint 1)
| Endpoint | Método | Descripción |
|---|---|---|
| `api/login.php` | POST (JSON `{email, password}`) | Inicia sesión. 200 ok, 400 datos inválidos, 401 credenciales incorrectas |
| `api/session.php` | GET | Devuelve el usuario en sesión o 401 si no hay sesión |
| `api/logout.php` | POST | Cierra la sesión |
