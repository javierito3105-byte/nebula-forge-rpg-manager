-- RPG Manager · Nebula Forge · Sprint 1 (Entorno Servidor)
-- Script reproducible desde cero: mysql -u root < rpg_manager.sql
DROP DATABASE IF EXISTS rpg_manager;
CREATE DATABASE rpg_manager CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE rpg_manager;

CREATE TABLE roles (
  id TINYINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(20) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE usuarios (
  id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(50) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol_id TINYINT UNSIGNED NOT NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (rol_id) REFERENCES roles(id)
) ENGINE=InnoDB;

CREATE TABLE campanas (
  id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  gm_id INT UNSIGNED NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  resumen TEXT,
  estado ENUM('borrador','activa','finalizada') NOT NULL DEFAULT 'borrador',
  creada_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (gm_id) REFERENCES usuarios(id)
) ENGINE=InnoDB;

CREATE TABLE personajes (
  id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  usuario_id INT UNSIGNED NOT NULL,
  campana_id INT UNSIGNED NULL,
  nombre VARCHAR(80) NOT NULL,
  clase VARCHAR(50) NOT NULL,
  nivel TINYINT UNSIGNED NOT NULL DEFAULT 1,
  historia TEXT,
  imagen VARCHAR(255) NULL,
  es_npc TINYINT(1) NOT NULL DEFAULT 0,
  habilitado TINYINT(1) NOT NULL DEFAULT 1,
  vida_max SMALLINT UNSIGNED NOT NULL DEFAULT 100,
  vida_actual SMALLINT UNSIGNED NOT NULL DEFAULT 100,
  resistencia_max SMALLINT UNSIGNED NOT NULL DEFAULT 100,
  resistencia_actual SMALLINT UNSIGNED NOT NULL DEFAULT 100,
  CONSTRAINT chk_nivel CHECK (nivel BETWEEN 1 AND 20),
  CONSTRAINT chk_vida CHECK (vida_actual <= vida_max),
  CONSTRAINT chk_resistencia CHECK (resistencia_actual <= resistencia_max),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (campana_id) REFERENCES campanas(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE caracteristicas (
  id SMALLINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(40) NOT NULL UNIQUE,
  descripcion VARCHAR(255)
) ENGINE=InnoDB;

CREATE TABLE personaje_caracteristica (
  personaje_id INT UNSIGNED NOT NULL,
  caracteristica_id SMALLINT UNSIGNED NOT NULL,
  valor TINYINT UNSIGNED NOT NULL DEFAULT 10,
  PRIMARY KEY (personaje_id, caracteristica_id),
  FOREIGN KEY (personaje_id) REFERENCES personajes(id) ON DELETE CASCADE,
  FOREIGN KEY (caracteristica_id) REFERENCES caracteristicas(id)
) ENGINE=InnoDB;

CREATE TABLE habilidades (
  id SMALLINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(60) NOT NULL UNIQUE,
  descripcion VARCHAR(255),
  coste_resistencia SMALLINT UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE personaje_habilidad (
  personaje_id INT UNSIGNED NOT NULL,
  habilidad_id SMALLINT UNSIGNED NOT NULL,
  nivel TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (personaje_id, habilidad_id),
  FOREIGN KEY (personaje_id) REFERENCES personajes(id) ON DELETE CASCADE,
  FOREIGN KEY (habilidad_id) REFERENCES habilidades(id)
) ENGINE=InnoDB;

CREATE TABLE objetos (
  id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(80) NOT NULL,
  descripcion VARCHAR(255),
  tipo ENUM('arma','armadura','consumible','herramienta','otro') NOT NULL DEFAULT 'otro'
) ENGINE=InnoDB;

CREATE TABLE inventario (
  personaje_id INT UNSIGNED NOT NULL,
  objeto_id INT UNSIGNED NOT NULL,
  cantidad SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (personaje_id, objeto_id),
  CONSTRAINT chk_cantidad CHECK (cantidad > 0),
  FOREIGN KEY (personaje_id) REFERENCES personajes(id) ON DELETE CASCADE,
  FOREIGN KEY (objeto_id) REFERENCES objetos(id)
) ENGINE=InnoDB;

CREATE TABLE participaciones (
  id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  campana_id INT UNSIGNED NOT NULL,
  usuario_id INT UNSIGNED NOT NULL,
  personaje_id INT UNSIGNED NULL,
  estado ENUM('activa','abandonada') NOT NULL DEFAULT 'activa',
  unido_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (campana_id, usuario_id),
  FOREIGN KEY (campana_id) REFERENCES campanas(id) ON DELETE CASCADE,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (personaje_id) REFERENCES personajes(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE invitaciones (
  id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  campana_id INT UNSIGNED NOT NULL,
  invitado_id INT UNSIGNED NOT NULL,
  estado ENUM('pendiente','aceptada','rechazada') NOT NULL DEFAULT 'pendiente',
  enviada_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  respondida_en DATETIME NULL,
  UNIQUE (campana_id, invitado_id),
  FOREIGN KEY (campana_id) REFERENCES campanas(id) ON DELETE CASCADE,
  FOREIGN KEY (invitado_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE partidas (
  id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  campana_id INT UNSIGNED NOT NULL,
  titulo VARCHAR(100) NOT NULL,
  fecha DATE NOT NULL,
  resumen TEXT,
  estado ENUM('programada','jugada','cancelada') NOT NULL DEFAULT 'programada',
  FOREIGN KEY (campana_id) REFERENCES campanas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE partida_personaje (
  partida_id INT UNSIGNED NOT NULL,
  personaje_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (partida_id, personaje_id),
  FOREIGN KEY (partida_id) REFERENCES partidas(id) ON DELETE CASCADE,
  FOREIGN KEY (personaje_id) REFERENCES personajes(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE notas (
  id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  partida_id INT UNSIGNED NOT NULL,
  usuario_id INT UNSIGNED NOT NULL,
  contenido TEXT NOT NULL,
  creada_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (partida_id) REFERENCES partidas(id) ON DELETE CASCADE,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE notificaciones (
  id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  usuario_id INT UNSIGNED NOT NULL,
  invitacion_id INT UNSIGNED NULL,
  tipo ENUM('invitacion','partida','sistema') NOT NULL DEFAULT 'sistema',
  mensaje VARCHAR(255) NOT NULL,
  leida TINYINT(1) NOT NULL DEFAULT 0,
  creada_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (invitacion_id) REFERENCES invitaciones(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ===== DATOS DE PRUEBA (contraseña de todos los usuarios: Nebula123) =====
INSERT INTO roles (nombre) VALUES ('GM'), ('Jugador');

INSERT INTO usuarios (nombre, email, password_hash, rol_id) VALUES
('Raquel GM', 'gm@nebula.com', '$2y$10$pEWpWgshSeHDjtbTT.OrZeNZmYse7uEnPb1Fe4yfg6QfDFQGPHXEO', 1),
('Capitán Jugador', 'jugador@nebula.com', '$2y$10$pEWpWgshSeHDjtbTT.OrZeNZmYse7uEnPb1Fe4yfg6QfDFQGPHXEO', 2),
('Dax', 'dax@nebula.com', '$2y$10$pEWpWgshSeHDjtbTT.OrZeNZmYse7uEnPb1Fe4yfg6QfDFQGPHXEO', 2);

INSERT INTO campanas (gm_id, nombre, resumen, estado) VALUES
(1, 'Ecos de Kepler', 'La tripulación investiga una señal que llega desde un planeta deshabitado.', 'activa'),
(1, 'La Flota Fantasma', 'Una flota desaparecida reaparece en el sector 9.', 'borrador');

INSERT INTO personajes (usuario_id, campana_id, nombre, clase, nivel, historia, vida_max, vida_actual, resistencia_max, resistencia_actual) VALUES
(2, 1, 'Kaela Vance', 'Piloto', 3, 'Contrabandista de la Franja Exterior.', 100, 100, 80, 80),
(3, 1, 'Dax Orion', 'Ingeniero', 2, 'Mecánico de estaciones mineras.', 90, 90, 70, 70);
INSERT INTO personajes (usuario_id, nombre, clase, nivel, historia, es_npc) VALUES
(1, 'Comandante Sorel', 'Militar', 5, 'PNJ: oficial de la flota desaparecida.', 1);

INSERT INTO caracteristicas (nombre, descripcion) VALUES
('Fuerza','Potencia física'),('Destreza','Agilidad y reflejos'),('Ingenio','Capacidad técnica y mental'),('Carisma','Influencia social');
INSERT INTO personaje_caracteristica VALUES (1,1,8),(1,2,15),(1,3,12),(1,4,13),(2,1,10),(2,2,11),(2,3,16),(2,4,9);

INSERT INTO habilidades (nombre, descripcion, coste_resistencia) VALUES
('Maniobra evasiva','Esquiva un ataque mientras pilota',10),('Reparación rápida','Arregla un sistema dañado',15);
INSERT INTO personaje_habilidad VALUES (1,1,2),(2,2,2);

INSERT INTO objetos (nombre, descripcion, tipo) VALUES
('Pistola de pulsos','Arma de energía de corto alcance','arma'),('Kit de reparación','Herramientas básicas','herramienta'),('Ración espacial','Recupera resistencia','consumible');
INSERT INTO inventario VALUES (1,1,1),(1,3,3),(2,2,1),(2,3,2);

INSERT INTO invitaciones (campana_id, invitado_id, estado, respondida_en) VALUES
(1,2,'aceptada',NOW()),(1,3,'aceptada',NOW()),(2,2,'pendiente',NULL);
INSERT INTO participaciones (campana_id, usuario_id, personaje_id) VALUES (1,2,1),(1,3,2);

INSERT INTO partidas (campana_id, titulo, fecha, resumen, estado) VALUES
(1,'La señal','2026-11-20','Aterrizaje en Kepler-22b. Se encontró una baliza antigua.','jugada'),
(1,'Tormenta de iones','2026-12-05','La nave sobrevivió a la tormenta con daños en el casco.','jugada'),
(1,'El archivo perdido','2027-01-10','La baliza apunta a una estación abandonada.','programada');
INSERT INTO partida_personaje VALUES (1,1),(1,2),(2,1),(2,2),(3,1),(3,2);

INSERT INTO notas (partida_id, usuario_id, contenido) VALUES (1,2,'Anotar las coordenadas de la baliza.');
INSERT INTO notificaciones (usuario_id, invitacion_id, tipo, mensaje) VALUES
(2,3,'invitacion','Raquel GM te ha invitado a la campaña La Flota Fantasma.'),
(2,NULL,'partida','Nueva partida programada: El archivo perdido (10/01/2027).');
