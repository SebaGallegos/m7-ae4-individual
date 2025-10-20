CREATE DATABASE tienda_online;
\c tienda_online;

CREATE TABLE clientes (
  id SERIAL PRIMARY KEY,
  nombre TEXT NOT NULL
);

CREATE TABLE ordenes (
  id SERIAL PRIMARY KEY,
  cliente_id INTEGER NOT NULL REFERENCES clientes(id)
);

CREATE TABLE productos (
  id SERIAL PRIMARY KEY,
  nombre TEXT NOT NULL,
  inventario INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE detalles_orden (
  id SERIAL PRIMARY KEY,
  orden_id INTEGER NOT NULL REFERENCES ordenes(id),
  producto_id INTEGER NOT NULL REFERENCES productos(id),
  cantidad INTEGER NOT NULL
);

-- Datos iniciales
INSERT INTO productos (nombre, inventario) VALUES
('Camisa', 10),
('Pantalón', 5);